const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const AdminSession = require("../models/AdminSession");

async function adminAuthMiddleware(req, res, next) {
    try {
        const authorization = req.headers.authorization || "";
        if (!authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Admin login is required."
            });
        }

        const token = authorization.slice("Bearer ".length);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const session = await AdminSession.findOne({
            sessionId: decoded.sessionId,
            adminId: decoded.id,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Admin session has expired or been revoked. Please sign in again."
            });
        }

        await AdminSession.updateOne(
            { _id: session._id },
            { $set: { lastSeenAt: new Date() } }
        );

        const admin = await Admin.findById(decoded.id).select("status");
        if (!admin || admin.status !== "active") {
            return res.status(401).json({
                success: false,
                message: "Active admin account not found."
            });
        }

        req.admin = admin;
        req.adminSession = session;
        next();
    } catch (error) {
        console.error("Admin Authentication Error:", error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin session."
        });
    }
}

module.exports = adminAuthMiddleware;
