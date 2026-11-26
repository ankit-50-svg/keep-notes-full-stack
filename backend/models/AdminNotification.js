const mongoose = require("mongoose");

const adminNotificationSchema = new mongoose.Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ["newUser", "feedback", "failedLogin", "system"],
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },
        readAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

adminNotificationSchema.index({ adminId: 1, createdAt: -1 });

module.exports = mongoose.model("AdminNotification", adminNotificationSchema);
