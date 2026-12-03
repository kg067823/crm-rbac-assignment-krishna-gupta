
const express = require("express");
const router = express.Router();

const {
  createTeamMember,
  getTeamMembers,
} = require("../controllers/teamController");

const { protect } = require("../middleware/authMiddleware");

// Create an employee
router.post("/", protect, createTeamMember);

// Get employees in the owner's organisation
router.get("/", protect, getTeamMembers);

module.exports = router;
