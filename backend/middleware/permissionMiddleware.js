
const PermissionTemplate = require("../models/PermissionTemplate");

const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      // 1. Authentication must happen before permission checking.
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      // 2. Only allow valid lead permissions.
      const allowedPermissions = [
        "view",
        "create",
        "edit",
        "delete",
        "export",
      ];

      if (!allowedPermissions.includes(permission)) {
        return res.status(400).json({
          success: false,
          message: "Invalid permission",
        });
      }

      // 3. Owners have full access within their own organisation.
      if (req.user.role === "OWNER") {
        req.leadVisibility = "ALL";
        return next();
      }

      // 4. Members must have an assigned permission template.
      if (!req.user.templateId) {
        return res.status(403).json({
          success: false,
          message: "No permission template assigned",
        });
      }

      // 5. Fetch the latest template from the database.
      const template = await PermissionTemplate.findOne({
        _id: req.user.templateId,
        organisationId: req.user.organisationId,
      });

      if (!template) {
        return res.status(403).json({
          success: false,
          message: "Permission template not found",
        });
      }

      // 6. Check whether the requested permission is allowed.
      if (!template.permissions.leads[permission]) {
        return res.status(403).json({
          success: false,
          message: `You do not have permission to ${permission} leads`,
        });
      }

      // 7. Attach current visibility settings for later use.
      req.leadVisibility = template.leadVisibility;

      next();
    } catch (error) {
      console.error("Permission middleware error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error while checking permissions",
      });
    }
  };
};

module.exports = requirePermission;
