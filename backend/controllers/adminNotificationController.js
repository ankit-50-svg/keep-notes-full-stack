const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const AdminNotification = require("../models/AdminNotification");
const { notifyAdmins } = require("../services/adminNotifications");

const preferenceKeys = ["newUser", "feedback", "failedLogin", "system", "showIcon"];

function getPreferences(admin) {
    const stored = admin.notificationPreferences || {};
    return {
        newUser: stored.newUser !== false,
        feedback: stored.feedback !== false,
        failedLogin: stored.failedLogin !== false,
        system: stored.system === true,
        showIcon: stored.showIcon !== false
    };
}

async function getNotifications(req, res) {
    try {
        const [admin, notifications, unreadCount] = await Promise.all([
            Admin.findById(req.admin._id).select("notificationPreferences"),
            AdminNotification.find({ adminId: req.admin._id })
                .sort({ createdAt: -1 })
                .limit(30)
                .lean(),
            AdminNotification.countDocuments({
                adminId: req.admin._id,
                readAt: null
            })
        ]);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found."
            });
        }

        return res.status(200).json({
            success: true,
            preferences: getPreferences(admin),
            unreadCount,
            notifications: notifications.map(notification => ({
                id: String(notification._id),
                type: notification.type,
                title: notification.title,
                message: notification.message,
                createdAt: notification.createdAt,
                readAt: notification.readAt
            }))
        });
    } catch (error) {
        console.error("Get Admin Notifications Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load admin notifications."
        });
    }
}

async function updateNotificationPreferences(req, res) {
    const preferences = req.body || {};
    const keys = Object.keys(preferences);

    if (keys.length === 0 || keys.some(key => !preferenceKeys.includes(key)) ||
        keys.some(key => typeof preferences[key] !== "boolean")) {
        return res.status(400).json({
            success: false,
            message: "Provide one or more valid boolean notification preferences."
        });
    }

    try {
        const updates = {};
        for (const key of keys) {
            updates[`notificationPreferences.${key}`] = preferences[key];
        }

        const admin = await Admin.findByIdAndUpdate(
            req.admin._id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).select("notificationPreferences");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification preferences saved.",
            preferences: getPreferences(admin)
        });
    } catch (error) {
        console.error("Update Admin Notification Preferences Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not save notification preferences."
        });
    }
}

async function markNotificationRead(req, res) {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid notification ID."
        });
    }

    try {
        const notification = await AdminNotification.findOneAndUpdate(
            { _id: req.params.id, adminId: req.admin._id },
            { $set: { readAt: new Date() } },
            { returnDocument: "after" }
        );
        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read."
        });
    } catch (error) {
        console.error("Mark Admin Notification Read Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not update notification."
        });
    }
}

async function markAllNotificationsRead(req, res) {
    try {
        await AdminNotification.updateMany(
            { adminId: req.admin._id, readAt: null },
            { $set: { readAt: new Date() } }
        );
        return res.status(200).json({
            success: true,
            message: "All notifications marked as read."
        });
    } catch (error) {
        console.error("Mark All Admin Notifications Read Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not update notifications."
        });
    }
}

async function publishSystemUpdate(req, res) {
    const body = req.body || {};
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!title || !message || title.length > 120 || message.length > 500) {
        return res.status(400).json({
            success: false,
            message: "A title and message (up to 120 and 500 characters) are required."
        });
    }

    try {
        await notifyAdmins("system", title, message);
        return res.status(201).json({
            success: true,
            message: "System update notification published."
        });
    } catch (error) {
        console.error("Publish Admin System Notification Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not publish system update notification."
        });
    }
}

module.exports = {
    getNotifications,
    updateNotificationPreferences,
    markNotificationRead,
    markAllNotificationsRead,
    publishSystemUpdate
};
