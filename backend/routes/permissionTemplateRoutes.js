
const express = require("express");
const router = express.Router();
const validateObjectId = require("../middleware/validateObjectId");

const {
  createTemplate,
  getTemplates,
  updateTemplate,
  assignTemplate,
} = require("../controllers/permissionTemplateController");

const { protect } = require("../middleware/authMiddleware");

// All routes require authentication.
// Owner authorization is checked inside each controller.

router.post("/", protect, createTemplate);

router.get("/", protect, getTemplates);

router.put(
  "/:id",
  protect,
  validateObjectId("id"),
  updateTemplate
);

router.put(
  "/assign/:userId",
  protect,
  validateObjectId("userId"),
  assignTemplate
);

module.exports = router;
