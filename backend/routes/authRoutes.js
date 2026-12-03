
const express = require("express");
const router = express.Router();

const {
    login,
    getCurrentUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Login
router.post("/login", login);

// Get current user and latest permissions
router.get("/me", protect, getCurrentUser);

module.exports = router;
