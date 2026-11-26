const Admin = require("../models/Admin");
const User = require("../models/User");
const LoginActivity = require("../models/LoginActivity");
const Feedback = require("../models/Feedback");
const FailedLoginAttempt = require("../models/FailedLoginAttempt");
const bcrypt = require("bcryptjs");
const { notifyAdmins } = require("../services/adminNotifications");


// ==========================================
// CREATE ADMIN
// ==========================================

const createAdmin = async (req, res) => {

    try {

        const { name, email, password } = req.body;


        // Check required fields

        if (!name || !email || !password) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, email and password are required."

            });

        }


        // Check password length

        if (password.length < 6) {

            return res.status(400).json({

                success: false,

                message:
                    "Password must be at least 6 characters."

            });

        }


        // Check if admin already exists

        const existingAdmin =
            await Admin.findOne({
                email: email.toLowerCase()
            });


        if (existingAdmin) {

            return res.status(409).json({

                success: false,

                message:
                    "Admin with this email already exists."

            });

        }


        // Create admin

        const admin = new Admin({

            name,

            email:
                email.toLowerCase(),

            password,

            role: "admin",

            status: "active"

        });


        // Save admin

        await admin.save();


        return res.status(201).json({

            success: true,

            message:
                "Admin created successfully.",

            admin: {

                id: admin._id,

                name: admin.name,

                email: admin.email,

                role: admin.role,

                status: admin.status

            }

        });


    } catch (error) {

        console.error(
            "Create Admin Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while creating admin."

        });

    }

};


// ==========================================
// GET ALL USERS
// ==========================================

const getAllUsers = async (req, res) => {

    try {

        const users =
            await User.find({ deletedAt: null })

                .select("-password")

                .sort({
                    createdAt: -1
                });


        return res.status(200).json({

            success: true,

            count: users.length,

            users: users

        });


    } catch (error) {

        console.error(
            "Get Users Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while fetching users."

        });

    }

};

const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        try {
            await notifyAdmins(
                "newUser",
                "New user added",
                "A user account was created by an administrator."
            );
        } catch (notificationError) {
            console.error("Admin-created User Notification Error:", notificationError);
        }

        return res.status(201).json({
            success: true,
            message: "User created successfully.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                status: user.status,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error("Create User Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while creating user."
        });
    }
};


// ==========================================
// TODAY'S UNIQUE LOGIN USERS
// ==========================================

const getTodayLogins = async (req, res) => {

    try {

        const startOfDay =
            new Date();

        startOfDay.setHours(
            0,
            0,
            0,
            0
        );


        const endOfDay =
            new Date();

        endOfDay.setHours(
            23,
            59,
            59,
            999
        );


        const users =
            await LoginActivity.distinct(
                "userId",
                {
                    loginTime: {

                        $gte:
                            startOfDay,

                        $lte:
                            endOfDay

                    }
                }
            );


        res.status(200).json({

            success: true,

            count:
                users.length

        });


    } catch (error) {

        console.error(
            "Today's Login Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Server error while fetching today's logins."

        });

    }

};


// ==========================================
// ADMIN LOGIN
// ==========================================

// ==========================================
// DELETE USER
// ==========================================

const deleteUser = async (req, res) => {

    try {

        const { id } =
            req.params;


        const deletedUser =
            await User.findOneAndUpdate(
                { _id: id, deletedAt: null },
                {
                    $set: {
                        deletedAt: new Date(),
                        deletionReason: "admin",
                        activeSessionId: null,
                        activeSessionExpiresAt: null
                    }
                },
                { new: true }
            );


        if (!deletedUser) {

            return res.status(404).json({

                success: false,

                message:
                    "Active user not found."

            });

        }


        res.status(200).json({

            success: true,

            message:
                "User moved to deleted users."

        });


    } catch (error) {

        console.error(
            "Delete User Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Server error while deleting user."

        });

    }

};

const getDeletedUsers = async (req, res) => {
    try {
        const users = await User.find({ deletedAt: { $ne: null } })
            .select("-password")
            .sort({ deletedAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        console.error("Get Deleted Users Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching deleted users."
        });
    }
};

const restoreUser = async (req, res) => {
    try {
        const user = await User.findOneAndUpdate(
            { _id: req.params.id, deletedAt: { $ne: null } },
            { $set: { deletedAt: null, deletionReason: null } },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Deleted user not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User restored successfully.",
            user
        });
    } catch (error) {
        console.error("Restore User Error:", error);
        const isInvalidId = error.name === "CastError";
        return res.status(isInvalidId ? 400 : 500).json({
            success: false,
            message: isInvalidId ? "Invalid user ID." : "Server error while restoring user."
        });
    }
};

const permanentlyDeleteUser = async (req, res) => {
    try {
        const user = await User.findOneAndDelete({
            _id: req.params.id,
            deletedAt: { $ne: null }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Deleted user not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User permanently deleted."
        });
    } catch (error) {
        console.error("Permanently Delete User Error:", error);
        const isInvalidId = error.name === "CastError";
        return res.status(isInvalidId ? 400 : 500).json({
            success: false,
            message: isInvalidId ? "Invalid user ID." : "Server error while permanently deleting user."
        });
    }
};

// ==========================================
// UPDATE USER STATUS
// ==========================================

const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or inactive."
            });
        }

        const update = { status };
        if (status === "inactive") {
            update.activeSessionId = null;
            update.activeSessionExpiresAt = null;
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { $set: update },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: `User ${status === "active" ? "activated" : "deactivated"} successfully.`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                status: user.status || "active",
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error("Update User Status Error:", error);
        const isInvalidId = error.name === "CastError";
        return res.status(isInvalidId ? 400 : 500).json({
            success: false,
            message: isInvalidId
                ? "Invalid user ID."
                : "Server error while updating user status."
        });
    }
};

const getAllFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find()
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            feedback: feedback.map(item => ({
                id: String(item._id),
                userName: item.userName,
                email: item.email,
                message: item.message,
                rating: item.rating || null,
                category: item.category || "general",
                createdAt: item.createdAt
            }))
        });
    } catch (error) {
        console.error("Get Feedback Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching feedback."
        });
    }
};


// ==========================================
// GET LOGIN ACTIVITIES
// ==========================================

const getLoginActivities = async (req, res) => {

    try {

        // Get all login activities

        const activities =
            await LoginActivity.find()

                .sort({
                    loginTime: -1
                });

        const failedAttempts = await FailedLoginAttempt.find({
            createdAt: {
                $gte: new Date(Date.now() - 15 * 60 * 1000)
            }
        })
            .sort({ createdAt: -1 })
            .select("_id createdAt")
            .lean();


        // ==========================================
        // TODAY'S DATE - INDIA
        // ==========================================

        const now =
            new Date();


        const indiaDate =
            new Intl.DateTimeFormat(
                "en-CA",
                {

                    timeZone:
                        "Asia/Kolkata",

                    year:
                        "numeric",

                    month:
                        "2-digit",

                    day:
                        "2-digit"

                }
            ).format(now);


        // ==========================================
        // TODAY'S START AND END
        // ==========================================

        const startOfDay =
            new Date(
                `${indiaDate}T00:00:00+05:30`
            );


        const endOfDay =
            new Date(
                `${indiaDate}T23:59:59.999+05:30`
            );


        // ==========================================
        // TODAY'S LOGIN ACTIVITIES
        // ==========================================

        const todayActivities =
            await LoginActivity.find({

                loginTime: {

                    $gte:
                        startOfDay,

                    $lte:
                        endOfDay

                }

            });


        // ==========================================
        // UNIQUE USERS TODAY
        // ==========================================

        const uniqueUserIds =
            new Set(

                todayActivities.map(

                    activity =>
                        activity.userId.toString()

                )

            );


        const todayLoginCount =
            uniqueUserIds.size;


        // ==========================================
        // SUCCESSFUL LOGIN EVENTS TODAY
        // ==========================================

        const todaySuccessfulLogins =
            todayActivities.length;


        // ==========================================
        // TODAY'S LOGOUTS
        // ==========================================

        const todayLogouts =
            todayActivities.filter(

                activity =>
                    activity.logoutTime !== null

            ).length;


        // ==========================================
        // RESPONSE
        // ==========================================

        res.status(200).json({

            success: true,

            // Total login activity records

            count:
                activities.length,


            // Unique users who logged in today

            todayLoginCount:
                todayLoginCount,


            // Total successful login events today

            todaySuccessfulLogins:
                todaySuccessfulLogins,


            // Total users who logged out today

            todayLogouts:
                todayLogouts,


            // All login activities

            activities:
                activities,

            failedAttempts:
                failedAttempts

        });


    } catch (error) {

        console.error(

            "Get Login Activities Error:",

            error

        );


        res.status(500).json({

            success: false,

            message:
                "Server error while fetching login activities."

        });

    }

};


// ==========================================
// EXPORTS
// ==========================================

module.exports = {

    createAdmin,

    createUser,

    getAllUsers,

    deleteUser,

    getDeletedUsers,

    restoreUser,

    permanentlyDeleteUser,

    updateUserStatus,

    getAllFeedback,

    getLoginActivities,

    getTodayLogins

};