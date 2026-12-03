
const User = require("../models/User");
const PermissionTemplate = require("../models/PermissionTemplate");
const bcrypt = require("bcryptjs");

// Check whether the logged-in user is an owner.
const checkOwner = (req, res) => {
  if (req.user.role !== "OWNER") {
    res.status(403).json({
      success: false,
      message: "Only organisation owners can manage team members",
    });
    return false;
  }

  return true;
};

// CREATE TEAM MEMBER
const createTeamMember = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const { name, email, password, templateId } = req.body;

    if (!name || !email || !password || !templateId) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and templateId are required",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // Check that the selected template belongs to this organisation.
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

    // Check for an existing email in this organisation.
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
      organisationId: req.user.organisationId,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Hash the password before storing it.
    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      organisationId: req.user.organisationId,
      role: "MEMBER",
      templateId: template._id,
    });

    return res.status(201).json({
      success: true,
      message: "Team member created successfully",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        organisationId: employee.organisationId,
        templateId: employee.templateId,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    console.error("Create team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create team member",
    });
  }
};


// GET ALL TEAM MEMBERS
const getTeamMembers = async (req, res) => {
  try {
    if (!checkOwner(req, res)) return;

    const employees = await User.find({
      organisationId: req.user.organisationId,
      role: "MEMBER",
    })
      .select("-password")
      .populate("templateId", "name permissions leadVisibility");

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error("Get team members error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch team members",
    });
  }
};

module.exports = {
  createTeamMember,
  getTeamMembers,
};
