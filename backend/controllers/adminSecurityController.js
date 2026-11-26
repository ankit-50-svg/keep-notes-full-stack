const { createHash, randomBytes, randomInt, timingSafeEqual } = require("node:crypto");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const AdminSession = require("../models/AdminSession");
const { createAdminMailer, sendAdminEmail } = require("../services/adminEmail");
const { recordFailedLogin } = require("../services/adminNotifications");

const OTP_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function hashValue(value) {
    return createHash("sha256").update(value).digest("hex");
}

function matchesHash(value, expectedHash) {
    if (!expectedHash) return false;
    const actual = Buffer.from(hashValue(value), "hex");
    const expected = Buffer.from(expectedHash, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function getAdminResponse(admin) {
    return {
        id: String(admin._id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
        status: admin.status
    };
}

async function createAdminSession(req, res, admin) {
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({
            success: false,
            message: "Admin sessions are unavailable because JWT_SECRET is not configured."
        });
    }

    const sessionId = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await AdminSession.create({
        adminId: admin._id,
        sessionId,
        userAgent: String(req.get("user-agent") || "Unknown device").slice(0, 500),
        ipAddress: String(req.ip || "Unknown").slice(0, 100),
        lastSeenAt: new Date(),
        expiresAt
    });

    const token = jwt.sign(
        { id: String(admin._id), sessionId },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );

    if (admin.loginAlerts) {
        try {
            await sendAdminEmail({
                to: admin.email,
                subject: "New Keep Notes admin login",
                text: `A new admin session was created at ${new Date().toLocaleString("en-IN")}.\nDevice: ${String(req.get("user-agent") || "Unknown device").slice(0, 300)}\nIP: ${req.ip || "Unknown"}`
            });
        } catch (error) {
            console.error("Admin Login Alert Error:", error.message);
        }
    }

    return res.status(200).json({
        success: true,
        message: "Admin login successful.",
        token,
        admin: getAdminResponse(admin)
    });
}

async function loginAdmin(req, res) {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const admin = await Admin.findOne({ email });
        if (!admin || admin.status !== "active" ||
            !await admin.comparePassword(password)) {
            try {
                await recordFailedLogin(email, req.ip);
            } catch (notificationError) {
                console.error("Failed Admin Login Notification Error:", notificationError);
            }
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        if (!admin.twoFactorEnabled) {
            return await createAdminSession(req, res, admin);
        }

        const code = String(randomInt(0, 1000000)).padStart(6, "0");
        const challengeToken = randomBytes(32).toString("hex");
        await sendAdminEmail({
            to: admin.email,
            subject: "Your Keep Notes admin sign-in code",
            text: `Your admin sign-in code is ${code}. It expires in 10 minutes.`
        });

        admin.twoFactorLoginChallengeHash = hashValue(challengeToken);
        admin.twoFactorLoginCodeHash = hashValue(code);
        admin.twoFactorLoginExpiresAt = new Date(Date.now() + OTP_TTL_MS);
        admin.twoFactorLoginAttempts = 0;
        await admin.save();

        return res.status(200).json({
            success: true,
            requiresTwoFactor: true,
            challengeToken,
            message: "A sign-in code was sent to your admin email."
        });
    } catch (error) {
        console.error("Admin Login Error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode === 503
                ? error.message
                : "Server error during admin login."
        });
    }
}

async function verifyAdminLoginOtp(req, res) {
    try {
        const { challengeToken, code } = req.body;
        if (typeof challengeToken !== "string" ||
            typeof code !== "string" || !/^\d{6}$/.test(code)) {
            return res.status(400).json({
                success: false,
                message: "Enter the 6-digit code sent to your email."
            });
        }

        const admin = await Admin.findOne({
            twoFactorLoginChallengeHash: hashValue(challengeToken)
        }).select(
            "+twoFactorLoginChallengeHash +twoFactorLoginCodeHash +twoFactorLoginExpiresAt +twoFactorLoginAttempts"
        );

        if (!admin || !admin.twoFactorEnabled ||
            !admin.twoFactorLoginExpiresAt ||
            admin.twoFactorLoginExpiresAt <= new Date() ||
            admin.twoFactorLoginAttempts >= MAX_OTP_ATTEMPTS) {
            return res.status(401).json({
                success: false,
                message: "The sign-in code expired or is invalid. Sign in again."
            });
        }
        if (admin.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "This admin account is inactive."
            });
        }

        if (!matchesHash(code, admin.twoFactorLoginCodeHash)) {
            admin.twoFactorLoginAttempts += 1;
            if (admin.twoFactorLoginAttempts >= MAX_OTP_ATTEMPTS) {
                admin.twoFactorLoginChallengeHash = null;
                admin.twoFactorLoginCodeHash = null;
                admin.twoFactorLoginExpiresAt = null;
            }
            await admin.save();
            return res.status(401).json({
                success: false,
                message: "Incorrect sign-in code."
            });
        }

        admin.twoFactorLoginChallengeHash = null;
        admin.twoFactorLoginCodeHash = null;
        admin.twoFactorLoginExpiresAt = null;
        admin.twoFactorLoginAttempts = 0;
        await admin.save();

        return await createAdminSession(req, res, admin);
    } catch (error) {
        console.error("Verify Admin Login Code Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not verify the sign-in code."
        });
    }
}

async function getSecuritySettings(req, res) {
    try {
        const admin = await Admin.findById(req.admin._id).select("twoFactorEnabled loginAlerts");
        if (!admin) {
            return res.status(404).json({ success: false, message: "Admin account not found." });
        }
        return res.status(200).json({
            success: true,
            settings: {
                twoFactorEnabled: Boolean(admin.twoFactorEnabled),
                loginAlerts: Boolean(admin.loginAlerts)
            }
        });
    } catch (error) {
        console.error("Get Admin Security Settings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load admin security settings."
        });
    }
}

async function changeAdminPassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;
        if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
            return res.status(400).json({
                success: false,
                message: "Current and new passwords are required."
            });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        const admin = await Admin.findById(req.admin._id);
        if (!admin || !await admin.comparePassword(currentPassword)) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        admin.password = newPassword;
        await admin.save();
        await AdminSession.updateMany(
            {
                adminId: admin._id,
                sessionId: { $ne: req.adminSession.sessionId },
                revokedAt: null
            },
            { $set: { revokedAt: new Date() } }
        );

        return res.status(200).json({
            success: true,
            message: "Admin password changed successfully."
        });
    } catch (error) {
        console.error("Change Admin Password Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not change admin password."
        });
    }
}

async function beginTwoFactorSetup(req, res) {
    try {
        const { currentPassword } = req.body;
        const admin = await Admin.findById(req.admin._id).select(
            "+twoFactorSetupCodeHash +twoFactorSetupExpiresAt +twoFactorSetupAttempts"
        );
        if (!admin || !await admin.comparePassword(currentPassword || "")) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }
        if (admin.twoFactorEnabled) {
            return res.status(409).json({
                success: false,
                message: "Two-factor authentication is already enabled."
            });
        }

        const code = String(randomInt(0, 1000000)).padStart(6, "0");
        await sendAdminEmail({
            to: admin.email,
            subject: "Enable Keep Notes admin two-factor authentication",
            text: `Your setup verification code is ${code}. It expires in 10 minutes.`
        });

        admin.twoFactorSetupCodeHash = hashValue(code);
        admin.twoFactorSetupExpiresAt = new Date(Date.now() + OTP_TTL_MS);
        admin.twoFactorSetupAttempts = 0;
        await admin.save();

        return res.status(200).json({
            success: true,
            message: "A verification code was sent to your admin email."
        });
    } catch (error) {
        console.error("Begin Admin Two-Factor Setup Error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode === 503
                ? error.message
                : "Could not start two-factor setup."
        });
    }
}

async function verifyTwoFactorSetup(req, res) {
    try {
        const { code } = req.body;
        if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
            return res.status(400).json({
                success: false,
                message: "Enter the 6-digit code sent to your email."
            });
        }

        const admin = await Admin.findById(req.admin._id).select(
            "+twoFactorSetupCodeHash +twoFactorSetupExpiresAt +twoFactorSetupAttempts"
        );
        if (!admin || !admin.twoFactorSetupExpiresAt ||
            admin.twoFactorSetupExpiresAt <= new Date() ||
            admin.twoFactorSetupAttempts >= MAX_OTP_ATTEMPTS) {
            return res.status(401).json({
                success: false,
                message: "The setup code expired. Start setup again."
            });
        }

        if (!matchesHash(code, admin.twoFactorSetupCodeHash)) {
            admin.twoFactorSetupAttempts += 1;
            if (admin.twoFactorSetupAttempts >= MAX_OTP_ATTEMPTS) {
                admin.twoFactorSetupCodeHash = null;
                admin.twoFactorSetupExpiresAt = null;
            }
            await admin.save();
            return res.status(401).json({
                success: false,
                message: "Incorrect verification code."
            });
        }

        admin.twoFactorEnabled = true;
        admin.twoFactorSetupCodeHash = null;
        admin.twoFactorSetupExpiresAt = null;
        admin.twoFactorSetupAttempts = 0;
        await admin.save();
        return res.status(200).json({
            success: true,
            message: "Two-factor authentication is enabled."
        });
    } catch (error) {
        console.error("Verify Admin Two-Factor Setup Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not verify two-factor setup."
        });
    }
}

async function disableTwoFactor(req, res) {
    try {
        const { currentPassword } = req.body;
        const admin = await Admin.findById(req.admin._id).select(
            "+twoFactorSetupCodeHash +twoFactorSetupExpiresAt +twoFactorSetupAttempts"
        );
        if (!admin || !await admin.comparePassword(currentPassword || "")) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        admin.twoFactorEnabled = false;
        admin.twoFactorSetupCodeHash = null;
        admin.twoFactorSetupExpiresAt = null;
        admin.twoFactorSetupAttempts = 0;
        await admin.save();
        return res.status(200).json({
            success: true,
            message: "Two-factor authentication is disabled."
        });
    } catch (error) {
        console.error("Disable Admin Two-Factor Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not disable two-factor authentication."
        });
    }
}

async function updateLoginAlerts(req, res) {
    try {
        if (typeof req.body.loginAlerts !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "loginAlerts must be true or false."
            });
        }
        if (req.body.loginAlerts) {
            const { transporter } = createAdminMailer();
            await transporter.verify();
        }

        const admin = await Admin.findByIdAndUpdate(
            req.admin._id,
            { $set: { loginAlerts: req.body.loginAlerts } },
            { new: true, runValidators: true }
        ).select("loginAlerts");
        if (!admin) {
            return res.status(404).json({ success: false, message: "Admin account not found." });
        }
        return res.status(200).json({
            success: true,
            message: "Login alert preference saved.",
            loginAlerts: Boolean(admin.loginAlerts)
        });
    } catch (error) {
        console.error("Update Admin Login Alerts Error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode === 503
                ? error.message
                : "Could not save login alert preference."
        });
    }
}

async function getAdminSessions(req, res) {
    try {
        const sessions = await AdminSession.find({
            adminId: req.admin._id,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        }).sort({ lastSeenAt: -1 }).lean();

        return res.status(200).json({
            success: true,
            sessions: sessions.map(session => ({
                id: session.sessionId,
                userAgent: session.userAgent,
                ipAddress: session.ipAddress,
                lastSeenAt: session.lastSeenAt,
                current: session.sessionId === req.adminSession.sessionId
            }))
        });
    } catch (error) {
        console.error("Get Admin Sessions Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load admin sessions."
        });
    }
}

async function revokeAdminSession(req, res) {
    try {
        if (req.params.sessionId === req.adminSession.sessionId) {
            return res.status(400).json({
                success: false,
                message: "Use Logout to end the current session."
            });
        }

        const session = await AdminSession.findOneAndUpdate(
            {
                adminId: req.admin._id,
                sessionId: req.params.sessionId,
                revokedAt: null
            },
            { $set: { revokedAt: new Date() } },
            { new: true }
        );
        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Active session not found."
            });
        }
        return res.status(200).json({ success: true, message: "Session signed out." });
    } catch (error) {
        console.error("Revoke Admin Session Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not sign out this session."
        });
    }
}

async function logoutAdmin(req, res) {
    try {
        await AdminSession.updateOne(
            { _id: req.adminSession._id, revokedAt: null },
            { $set: { revokedAt: new Date() } }
        );
        return res.status(200).json({ success: true, message: "Admin session signed out." });
    } catch (error) {
        console.error("Admin Logout Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not sign out admin session."
        });
    }
}

module.exports = {
    loginAdmin,
    verifyAdminLoginOtp,
    getSecuritySettings,
    changeAdminPassword,
    beginTwoFactorSetup,
    verifyTwoFactorSetup,
    disableTwoFactor,
    updateLoginAlerts,
    getAdminSessions,
    revokeAdminSession,
    logoutAdmin
};
