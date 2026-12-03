
const express = require("express");
const router = express.Router();
const validateObjectId = require("../middleware/validateObjectId");
const validateRequest = require("../middleware/validateRequest");
const {
  createLeadValidator,
  updateLeadValidator,
} = require("../validators/leadValidator");

const {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  searchLeads,
  exportLeads,
} = require("../controllers/leadController");

const { protect } = require("../middleware/authMiddleware");
const requirePermission = require("../middleware/permissionMiddleware");

// View leads
router.get(
  "/",
  protect,
  requirePermission("view"),
  getLeads
);

// Create lead
router.post(
  "/",
  protect,
  requirePermission("create"),
  createLeadValidator,
  validateRequest,
  createLead
);

// Update lead
router.put(
  "/:id",
  protect,
  requirePermission("edit"),
  validateObjectId("id"),
  updateLeadValidator,
  validateRequest,
  updateLead
);

// Delete lead
router.delete(
  "/:id",
  protect,
  requirePermission("delete"),
  validateObjectId("id"),
  deleteLead
);

// Search and filter leads
router.get(
  "/search",
  protect,
  requirePermission("view"),
  searchLeads
);

// Export leads to CSV
router.get(
  "/export",
  protect,
  requirePermission("export"),
  exportLeads
);

module.exports = router;
