const { body } = require("express-validator");

const createLeadValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Lead name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address"),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone cannot exceed 20 characters"),

  body("company")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Company cannot exceed 100 characters"),

  body("status")
    .optional()
    .isIn(["NEW", "CONTACTED", "CONVERTED", "LOST"])
    .withMessage("Invalid lead status"),
];

// Validation for updating a lead
const updateLeadValidator = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address"),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone cannot exceed 20 characters"),

  body("company")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Company cannot exceed 100 characters"),

  body("status")
    .optional()
    .isIn(["NEW", "CONTACTED", "CONVERTED", "LOST"])
    .withMessage("Invalid lead status"),
];

module.exports = {
  createLeadValidator,
  updateLeadValidator,
};