const mongoose = require("mongoose");

const adminSessionSchema = new mongoose.Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
            index: true
        },
        sessionId: {
            type: String,
            required: true,
            unique: true
        },
        userAgent: {
            type: String,
            default: "Unknown device"
        },
        ipAddress: {
            type: String,
            default: "Unknown"
        },
        lastSeenAt: {
            type: Date,
            default: Date.now
        },
        expiresAt: {
            type: Date,
            required: true
        },
        revokedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("AdminSession", adminSessionSchema);
