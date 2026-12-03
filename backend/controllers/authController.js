
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const PermissionTemplate = require("../models/PermissionTemplate");

// LOGIN USER
const login = async (req, res) => {
    try {
        const { email, password, organisationId } = req.body;

        // Validate required fields
        if (
            !email ||
            typeof email !== "string" ||
            !password ||
            typeof password !== "string" ||
            !organisationId
        ) {
            return res.status(400).json({
                success: false,
                message: "Email, password and organisation ID are required"
            });
        }

        // Validate organisation ID
        if (!mongoose.Types.ObjectId.isValid(organisationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organisation ID"
            });
        }

        // Validate email
        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        // Find user inside the specified organisation
        const user = await User.findOne({
            email: normalizedEmail,
            organisationId
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Server configuration error"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Login response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                organisationId: user.organisationId,
                templateId: user.templateId
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during login"
        });
    }
};


// GET CURRENT USER AND LATEST PERMISSIONS
const getCurrentUser = async (req, res) => {
    try {
        const user = req.user;

        // OWNER: Full permissions
        if (user.role === "OWNER") {
            return res.status(200).json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    organisationId: user.organisationId,
                    templateId: null,
                    permissions: {
                        leads: {
                            view: true,
                            create: true,
                            edit: true,
                            delete: true,
                            export: true
                        }
                    },
                    leadVisibility: "ALL"
                }
            });
        }

        // MEMBER: No template assigned
        if (!user.templateId) {
            return res.status(200).json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    organisationId: user.organisationId,
                    templateId: null,
                    permissions: {
                        leads: {
                            view: false,
                            create: false,
                            edit: false,
                            delete: false,
                            export: false
                        }
                    },
                    leadVisibility: "ASSIGNED"
                }
            });
        }

        // Fetch latest permission template
        const template = await PermissionTemplate.findOne({
            _id: user.templateId,
            organisationId: user.organisationId
        });

        const defaultPermissions = {
            leads: {
                view: false,
                create: false,
                edit: false,
                delete: false,
                export: false
            }
        };

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                organisationId: user.organisationId,
                templateId: template ? template._id : null,
                permissions: template
                    ? template.permissions
                    : defaultPermissions,
                leadVisibility: template
                    ? template.leadVisibility
                    : "ASSIGNED"
            }
        });

    } catch (error) {
        console.error("Get current user error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch current user"
        });
    }
};


// EXPORT BOTH FUNCTIONS
module.exports = {
    login,
    getCurrentUser
};
