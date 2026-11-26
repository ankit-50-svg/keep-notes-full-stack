const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "No authorization token provided."
            });
        }

        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization format."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id).select("activeSessionId status deletedAt");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Account not found. Please log in again."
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

        if (decoded.sessionId
            ? decoded.sessionId !== user.activeSessionId
            : Boolean(user.activeSessionId)) {
            return res.status(401).json({
                success: false,
                message: "This session is no longer active. Please log in again."
            });
        }

        req.user = decoded;

        next();

    } catch (error) {

        console.error("Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};

module.exports = authMiddleware;