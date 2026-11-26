const User = require("../models/User");
const LoginActivity = require("../models/LoginActivity");
const Label = require("../models/label");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { createHash, randomBytes, randomUUID } = require("node:crypto");
const { notifyAdmins, recordFailedLogin } = require("../services/adminNotifications");
const { getSystemSettings } = require("../services/systemSettings");
const SESSION_LEASE_MS = 3 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000;
const PASSWORD_RESET_MESSAGE =
    "If an account exists for that email, a password reset link will be sent.";

// =========================
// REGISTER
// =========================

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const systemSettings = await getSystemSettings();
        if (!systemSettings.allowRegistration) {
            return res.status(403).json({
                success: false,
                message: "New account registration is currently disabled."
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: systemSettings.defaultUserRole
        });

        try {
            await notifyAdmins(
                "newUser",
                "New user registered",
                "A new account has been created."
            );
        } catch (notificationError) {
            console.error("New User Admin Notification Error:", notificationError);
        }

        res.status(201).json({
            success: true,
            message: "Registration successful.",
            user: {
                _id: user._id,
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });

    } catch (error) {
        console.error("Register Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};


// =========================
// LOGIN
// =========================

const login = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });

        }

        const user = await User.findOne({ email });

        if (!user) {
            try {
                await recordFailedLogin(email, req.ip);
            } catch (notificationError) {
                console.error("Failed Login Notification Error:", notificationError);
            }

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            try {
                await recordFailedLogin(email, req.ip);
            } catch (notificationError) {
                console.error("Failed Login Notification Error:", notificationError);
            }

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        if (user.deletedAt) {
            return res.status(403).json({
                success: false,
                message: "This account has been deleted."
            });
        }

        if (user.status === "inactive") {
            return res.status(403).json({
                success: false,
                message: "This account has been deactivated."
            });
        }

        const sessionId = randomUUID();
        const sessionExpiresAt = new Date(Date.now() + SESSION_LEASE_MS);
        const sessionUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                $or: [
                    { activeSessionId: null },
                    { activeSessionId: { $exists: false } },
                    { activeSessionExpiresAt: { $lte: new Date() } }
                ]
            },
            {
                $set: {
                    activeSessionId: sessionId,
                    activeSessionExpiresAt: sessionExpiresAt
                }
            },
            { new: true }
        );

        if (!sessionUser) {
            return res.status(409).json({
                success: false,
                message: "This account is already logged in on another device. Log out there first."
            });
        }

        // LOGIN ACTIVITY
        try {
            await LoginActivity.create({
                userId: user._id,
                name: user.name,
                email: user.email,
                loginTime: new Date()
            });
        } catch (error) {
            await User.updateOne(
                { _id: user._id, activeSessionId: sessionId },
                { $set: { activeSessionId: null, activeSessionExpiresAt: null } }
            );
            throw error;
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                sessionId
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                _id: user._id,
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });

    } catch (error) {

        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

const heartbeat = async (req, res) => {
    try {
        const sessionExpiresAt = new Date(Date.now() + SESSION_LEASE_MS);
        const result = await User.updateOne(
            { _id: req.user.id, activeSessionId: req.user.sessionId },
            { $set: { activeSessionExpiresAt: sessionExpiresAt } }
        );

        if (result.matchedCount === 0) {
            return res.status(401).json({
                success: false,
                message: "This session is no longer active. Please log in again."
            });
        }

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Session Heartbeat Error:", error);
        return res.status(500).json({ success: false, message: "Could not refresh session." });
    }
};

// LOGOUT
const logout = async (req, res) => {
    try {

        const sessionResult = await User.updateOne(
            { _id: req.user.id, activeSessionId: req.user.sessionId },
            { $set: { activeSessionId: null, activeSessionExpiresAt: null } }
        );

        if (sessionResult.modifiedCount > 0) {
            try {
                const activity = await LoginActivity.findOne({
                    userId: req.user.id,
                    logoutTime: null
                }).sort({ loginTime: -1 });

                if (activity) {
                    activity.logoutTime = new Date();
                    await activity.save();
                }
            } catch (activityError) {
                console.error("Logout activity update error:", activityError);
            }
        }

        res.status(200).json({
            success: true,
            message: "Logout successful."
        });

    } catch (error) {

        console.error("Logout Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during logout."
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body || {};
        if (typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string" ||
            !currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password, new password and confirmation are required."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New passwords do not match."
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        const currentPasswordMatches = await bcrypt.compare(currentPassword, user.password);
        if (!currentPasswordMatches) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const newPasswordMatches = await bcrypt.compare(newPassword, user.password);
        if (newPasswordMatches) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from the current password."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.passwordResetTokenHash = null;
        user.passwordResetExpiresAt = null;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });
    } catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while changing password."
        });
    }
};

const requestPasswordReset = async (req, res) => {
    const email = typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPassword = process.env.SMTP_PASS;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    if (!smtpHost || !smtpUser || !smtpPassword ||
        !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
        console.error("Password reset email is unavailable because SMTP is not configured.");
        return res.status(503).json({
            success: false,
            message: "Password reset email is not configured yet. Please contact support."
        });
    }

    let appBaseUrl;
    try {
        appBaseUrl = new URL(process.env.APP_BASE_URL || "http://localhost:5000");
        if (appBaseUrl.protocol !== "http:" && appBaseUrl.protocol !== "https:") {
            throw new Error("APP_BASE_URL must use HTTP or HTTPS.");
        }
    } catch (error) {
        console.error("Password reset URL configuration error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Password reset is temporarily unavailable."
        });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(200).json({
                success: true,
                message: PASSWORD_RESET_MESSAGE
            });
        }

        const resetToken = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(resetToken).digest("hex");
        user.passwordResetTokenHash = tokenHash;
        user.passwordResetExpiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
        await user.save();

        const resetUrl = new URL("/password-recovery.html", appBaseUrl);
        resetUrl.searchParams.set("token", resetToken);

        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: smtpUser,
                pass: smtpPassword
            }
        });

        try {
            await transporter.sendMail({
                from: process.env.SMTP_FROM?.trim() || smtpUser,
                to: user.email,
                subject: "Reset your Keep Notes password",
                text: `Use this link within 30 minutes to reset your password: ${resetUrl.toString()}`,
                html: `<p>Use this link within 30 minutes to reset your Keep Notes password:</p><p><a href="${resetUrl.toString()}">Reset password</a></p>`
            });
        } catch (error) {
            await User.updateOne(
                { _id: user._id, passwordResetTokenHash: tokenHash },
                { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } }
            );
            throw error;
        }

        return res.status(200).json({
            success: true,
            message: PASSWORD_RESET_MESSAGE
        });
    } catch (error) {
        console.error("Password Reset Request Error:", error);
        return res.status(503).json({
            success: false,
            message: "Could not process the password reset request. Please try again later."
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, newPassword, confirmPassword } = req.body || {};
        if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or expired."
            });
        }

        if (typeof newPassword !== "string" || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New passwords do not match."
            });
        }

        const tokenHash = createHash("sha256").update(token).digest("hex");
        const user = await User.findOne({
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: { $gt: new Date() }
        }).select("+passwordResetTokenHash +passwordResetExpiresAt");

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or expired."
            });
        }

        const sameAsCurrentPassword = await bcrypt.compare(newPassword, user.password);
        if (sameAsCurrentPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from the current password."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.passwordResetTokenHash = null;
        user.passwordResetExpiresAt = null;
        user.activeSessionId = null;
        user.activeSessionExpiresAt = null;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please sign in with your new password."
        });
    } catch (error) {
        console.error("Password Reset Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while resetting password."
        });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const { password } = req.body;
        if (!password) {
            return res.status(400).json({ success: false, message: "Password is required." });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "Account not found." });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: "Password is incorrect." });
        }

        await Promise.all([
            Label.deleteMany({ userId: user._id }),
            LoginActivity.deleteMany({ userId: user._id })
        ]);
        await user.deleteOne();

        return res.json({ success: true, message: "Account deleted." });
    } catch (error) {
        console.error("Delete Account Error:", error);
        return res.status(500).json({ success: false, message: "Server error while deleting account." });
    }
};

module.exports = {
    register,
    login,
    heartbeat,
    logout,
    changePassword,
    requestPasswordReset,
    resetPassword,
    deleteAccount
};