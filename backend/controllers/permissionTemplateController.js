
const PermissionTemplate = require("../models/PermissionTemplate");
const User = require("../models/User");

// Reusable owner-only check
const checkOwner = (req, res) => {
  if (req.user.role !== "OWNER") {
    res.status(403).json({
      success: false,
      message: "Only organisation owners can manage permission templates",
    });
    return false;
  }

  return true;
};

// Validate permission data
const validateTemplateData = (permissions, leadVisibility) => {
  const allowedKeys = ["view", "create", "edit", "delete", "export"];

  if (
    !permissions ||
    typeof permissions !== "object" ||
    !permissions.leads ||
    typeof permissions.leads !== "object"
  ) {
    return false;
  }

  const keys = Object.keys(permissions.leads);

  if (
    keys.some((key) => !allowedKeys.includes(key)) ||
    allowedKeys.some((key) => typeof permissions.leads[key] !== "boolean")
  ) {
    return false;
  }

  if (!["ASSIGNED", "ALL"].includes(leadVisibility)) {
    return false;
  }

  return true;
};


// CREATE TEMPLATE
const createTemplate = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const { name, permissions, leadVisibility } = req.body;

    if (!name || !validateTemplateData(permissions, leadVisibility)) {
      return res.status(400).json({
        success: false,
        message: "Valid name, permissions and leadVisibility are required",
      });
    }

    const template = await PermissionTemplate.create({
      name: name.trim(),
      organisationId: req.user.organisationId,
      permissions,
      leadVisibility,
    });

    return res.status(201).json({
      success: true,
      message: "Permission template created successfully",
      template,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A template with this name already exists",
      });
    }

    console.error("Create template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create permission template",
    });
  }
};


// GET ALL TEMPLATES
const getTemplates = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const templates = await PermissionTemplate.find({
      organisationId: req.user.organisationId,
    });

    return res.status(200).json({
      success: true,
      count: templates.length,
      templates,
    });
  } catch (error) {
    console.error("Get templates error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch permission templates",
    });
  }
};


// UPDATE TEMPLATE
const updateTemplate = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const { name, permissions, leadVisibility } = req.body;

    const template = await PermissionTemplate.findOne({
      _id: req.params.id,
      organisationId: req.user.organisationId,
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Permission template not found",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Template name cannot be empty",
        });
      }

      template.name = name.trim();
    }

    if (permissions !== undefined || leadVisibility !== undefined) {
      const finalPermissions = permissions || {
        leads: {
            view: template.permissions.leads.view,
            create: template.permissions.leads.create,
            edit: template.permissions.leads.edit,
            delete: template.permissions.leads.delete,
            export: template.permissions.leads.export,
        },
    };
      const finalVisibility = leadVisibility || template.leadVisibility;

      if (!validateTemplateData(finalPermissions, finalVisibility)) {
        return res.status(400).json({
          success: false,
          message: "Invalid permissions or lead visibility",
        });
      }

      template.permissions = finalPermissions;
      template.leadVisibility = finalVisibility;
    }

    await template.save();

    return res.status(200).json({
      success: true,
      message: "Permission template updated successfully",
      template,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A template with this name already exists",
      });
    }

    console.error("Update template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update permission template",
    });
  }
};


// ASSIGN TEMPLATE TO EMPLOYEE
const assignTemplate = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const { templateId } = req.body;

    if (!templateId) {
      return res.status(400).json({
        success: false,
        message: "Template ID is required",
      });
    }

    // Find employee within the owner's organisation.
    const employee = await User.findOne({
      _id: req.params.userId,
      organisationId: req.user.organisationId,
      role: "MEMBER",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found in your organisation",
      });
    }

    // Template must belong to the same organisation.
    const template = await PermissionTemplate.findOne({
      _id: templateId,
      organisationId: req.user.organisationId,
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Permission template not found in your organisation",
      });
    }

    employee.templateId = template._id;
    await employee.save();

    return res.status(200).json({
      success: true,
      message: "Permission template assigned successfully",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        templateId: employee.templateId,
      },
    });
  } catch (error) {
    console.error("Assign template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign permission template",
    });
  }
};

module.exports = {
  createTemplate,
  getTemplates,
  updateTemplate,
  assignTemplate,
};
