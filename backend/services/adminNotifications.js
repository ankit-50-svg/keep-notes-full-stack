const { createHash } = require("node:crypto");
const Admin = require("../models/Admin");
const AdminNotification = require("../models/AdminNotification");
const FailedLoginAttempt = require("../models/FailedLoginAttempt");

const FAILED_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const FAILED_LOGIN_THRESHOLD = 5;
const DEFAULT_PREFERENCES = {
    newUser: true,
    feedback: true,
    failedLogin: true,
    system: false
};

async function notifyAdmins(type, title, message) {
    const admins = await Admin.find({
        status: "active",
        $or: [
            { [`notificationPreferences.${type}`]: true },
            ...(DEFAULT_PREFERENCES[type] ? [{ [`notificationPreferences.${type}`]: { $exists: false } }] : [])
        ]
    }).select("_id").lean();

    if (admins.length === 0) return;

    await AdminNotification.insertMany(admins.map(admin => ({
        adminId: admin._id,
        type,
        title,
        message
    })));
}

async function recordFailedLogin(email, ipAddress) {
    const identityHash = createHash("sha256")
        .update(`${String(email).trim().toLowerCase()}\0${String(ipAddress || "")}`)
        .digest("hex");
    const windowStart = new Date(Date.now() - FAILED_LOGIN_WINDOW_MS);

    await FailedLoginAttempt.create({ identityHash });
    const recentAttempts = await FailedLoginAttempt.countDocuments({
        identityHash,
        createdAt: { $gte: windowStart }
    });

    if (recentAttempts === FAILED_LOGIN_THRESHOLD) {
        await notifyAdmins(
            "failedLogin",
            "Repeated failed sign-ins",
            "Five failed sign-in attempts for the same account and network were detected within 15 minutes."
        );
    }
}

module.exports = { notifyAdmins, recordFailedLogin };
