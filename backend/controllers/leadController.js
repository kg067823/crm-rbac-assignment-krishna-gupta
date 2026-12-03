const { Parser } = require("json2csv");
const Lead = require("../models/Lead");

// GET /api/leads
const getLeads = async (req, res) => {
  try {
    // Always restrict results to the logged-in user's organisation.
    const filter = {
      organisationId: req.user.organisationId,
    };

    // If visibility is ASSIGNED, show only leads assigned to this user.
    if (req.leadVisibility === "ASSIGNED") {
      filter.assignedTo = req.user._id;
    }

    // Fetch leads matching the security filters.
    const leads = await Lead.find(filter)
      .populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error("Get leads error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leads",
    });
  }
};



const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, status, assignedTo } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    // By default, assign a new lead to the logged-in user.
    let finalAssignedTo = req.user._id;

    // Only owners can assign leads to other team members.
    if (assignedTo) {
      if (req.user.role !== "OWNER") {
        return res.status(403).json({
          success: false,
          message: "Only owners can assign leads to other users",
        });
      }

      const User = require("../models/User");

      const assignedUser = await User.findOne({
        _id: assignedTo,
        organisationId: req.user.organisationId,
      });

      if (!assignedUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee for this organisation",
        });
      }

      finalAssignedTo = assignedUser._id;
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      company,
      status,
      organisationId: req.user.organisationId,
      assignedTo: finalAssignedTo,
    });

    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      lead,
    });
  } catch (error) {
    console.error("Create lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create lead",
    });
  }
};


// PUT /api/leads/:id
const updateLead = async (req, res) => {
  try {
    // Find the lead only inside the user's organisation.
    const filter = {
      _id: req.params.id,
      organisationId: req.user.organisationId,
    };

    // Members with ASSIGNED visibility can update only their own leads.
    if (
      req.user.role !== "OWNER" &&
      req.leadVisibility === "ASSIGNED"
    ) {
      filter.assignedTo = req.user._id;
    }

    const lead = await Lead.findOne(filter);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    // Allow only these fields to be updated.
    const allowedFields = [
      "name",
      "email",
      "phone",
      "company",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        lead[field] = req.body[field];
      }
    });

    // Only owners can reassign leads.
    if (req.body.assignedTo !== undefined) {
      if (req.user.role !== "OWNER") {
        return res.status(403).json({
          success: false,
          message: "Only owners can reassign leads",
        });
      }

      const User = require("../models/User");

      const assignedUser = await User.findOne({
        _id: req.body.assignedTo,
        organisationId: req.user.organisationId,
      });

      if (!assignedUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee for this organisation",
        });
      }

      lead.assignedTo = assignedUser._id;
    }

    await lead.save();

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    console.error("Update lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lead",
    });
  }
};


// DELETE /api/leads/:id
const deleteLead = async (req, res) => {
  try {
    const filter = {
      _id: req.params.id,
      organisationId: req.user.organisationId,
    };

    // Members with ASSIGNED visibility can delete only their own leads.
    if (
      req.user.role !== "OWNER" &&
      req.leadVisibility === "ASSIGNED"
    ) {
      filter.assignedTo = req.user._id;
    }

    const lead = await Lead.findOneAndDelete(filter);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    console.error("Delete lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete lead",
    });
  }
};


// GET /api/leads/search
const searchLeads = async (req, res) => {
  try {
    const { q, status } = req.query;

    // Always restrict results to the logged-in user's organisation.
    const filter = {
      organisationId: req.user.organisationId,
    };

    // Apply assigned-lead restriction for members.
    if (req.leadVisibility === "ASSIGNED") {
      filter.assignedTo = req.user._id;
    }

    // Search by name, email or company.
    if (q && q.trim()) {
      const safeQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeQuery, $options: "i" } },
        { email: { $regex: safeQuery, $options: "i" } },
        { company: { $regex: safeQuery, $options: "i" } },
      ];
    }

    // Optional status filter.
    if (status) {
      const allowedStatuses = [
        "NEW",
        "CONTACTED",
        "CONVERTED",
        "LOST",
      ];

      if (!allowedStatuses.includes(status.toUpperCase())) {
        return res.status(400).json({
          success: false,
          message: "Invalid lead status",
        });
      }

      filter.status = status.toUpperCase();
    }

    const leads = await Lead.find(filter)
      .populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error("Search leads error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search leads",
    });
  }
};


// GET /api/leads/export
const exportLeads = async (req, res) => {
  try {
    // Apply the same organisation and visibility restrictions.
    const filter = {
      organisationId: req.user.organisationId,
    };

    if (req.leadVisibility === "ASSIGNED") {
      filter.assignedTo = req.user._id;
    }

    const leads = await Lead.find(filter)
      .populate("assignedTo", "name email")
      .lean();

    // Select only the fields we want in the CSV.
    const csvData = leads.map((lead) => ({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      status: lead.status,
      assignedTo: lead.assignedTo
        ? lead.assignedTo.name
        : "",
      createdAt: lead.createdAt,
    }));

    const parser = new Parser({
      fields: [
        "name",
        "email",
        "phone",
        "company",
        "status",
        "assignedTo",
        "createdAt",
      ],
    });

    const csv = parser.parse(csvData);

    res.header("Content-Type", "text/csv");
    res.attachment("leads.csv");

    return res.status(200).send(csv);
  } catch (error) {
    console.error("Export leads error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to export leads",
    });
  }
};


module.exports = {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  searchLeads,
  exportLeads,
};