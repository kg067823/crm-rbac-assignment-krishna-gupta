const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        organisationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organisation",
            required: true
        },

        role: {
            type: String,
            enum: ["OWNER", "MEMBER"],
            default: "MEMBER"
        },

        templateId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PermissionTemplate",
            default: null
        }
    },
    { timestamps: true }
);

userSchema.index(
    { organisationId: 1, email: 1 },
    { unique: true }
);

module.exports = mongoose.model("User", userSchema);