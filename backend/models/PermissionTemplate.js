const mongoose = require("mongoose");

const permissionTemplateSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        organisationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organisation",
            required: true
        },

        permissions: {
            leads: {
                view: { type: Boolean, default: false },
                create: { type: Boolean, default: false },
                edit: { type: Boolean, default: false },
                delete: { type: Boolean, default: false },
                export: { type: Boolean, default: false }
            }
        },

        leadVisibility: {
            type: String,
            enum: ["ASSIGNED", "ALL"],
            default: "ASSIGNED"
        }
    },
    { timestamps: true }
);

permissionTemplateSchema.index(
    { organisationId: 1, name: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "PermissionTemplate",
    permissionTemplateSchema
);