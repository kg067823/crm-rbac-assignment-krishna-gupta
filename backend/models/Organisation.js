const mongoose = require("mongoose");

const organisationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "Organisation",
    organisationSchema
);