const User = require("../models/User");
const LoginActivity = require("../models/LoginActivity");
const Label = require("../models/label");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");
const SESSION_LEASE_MS = 3 * 60 * 1000;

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
            password: hashedPassword
        });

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

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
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
    deleteAccount
};
