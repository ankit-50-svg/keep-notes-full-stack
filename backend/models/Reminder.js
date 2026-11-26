const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        externalId: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },
        description: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },
        date: {
            type: String,
            required: true
        },
        time: {
            type: String,
            required: true
        },
        scheduledAt: {
            type: Date,
            required: true
        },
        notificationMethod: {
            type: String,
            enum: ["email", "sms"],
            required: true
        },
        phone: {
            type: String,
            default: ""
        },
        completed: {
            type: Boolean,
            default: false
        },
        deliveryStatus: {
            type: String,
            enum: ["pending", "sending", "sent", "failed", "cancelled"],
            default: "pending"
        },
        deliveryError: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

reminderSchema.index({ userId: 1, externalId: 1 }, { unique: true });
reminderSchema.index({ deliveryStatus: 1, scheduledAt: 1 });

module.exports = mongoose.model("Reminder", reminderSchema);
