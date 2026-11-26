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
            unique: true,
            lowercase: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },

        role: {
            type: String,
            enum: ["user"],
            default: "user"
        },

        deletedAt: {
            type: Date,
            default: null
        },

        deletionReason: {
            type: String,
            enum: ["admin", "user", "inactive", null],
            default: null
        },

        password: {
            type: String,
            required: true
        },

        passwordResetTokenHash: {
            type: String,
            default: null,
            select: false
        },

        passwordResetExpiresAt: {
            type: Date,
            default: null,
            select: false
        },

        activeSessionId: {
            type: String,
            default: null
        },

        activeSessionExpiresAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);