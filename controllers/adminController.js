const Admin = require("../models/Admin");
const User = require("../models/User");
const LoginActivity = require("../models/LoginActivity");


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
            await User.find()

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

const loginAdmin = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        // Check required fields

        if (!email || !password) {

            return res.status(400).json({

                success: false,

                message:
                    "Email and password are required."

            });

        }


        // Find admin

        const admin =
            await Admin.findOne({

                email:
                    email.toLowerCase()

            });


        // Admin not found

        if (!admin) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid admin email or password."

            });

        }


        // Check admin status

        if (admin.status !== "active") {

            return res.status(403).json({

                success: false,

                message:
                    "This admin account is inactive."

            });

        }


        // Compare password

        const isPasswordCorrect =
            await admin.comparePassword(
                password
            );


        if (!isPasswordCorrect) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid admin email or password."

            });

        }


        // Login successful

        return res.status(200).json({

            success: true,

            message:
                "Admin login successful.",

            admin: {

                id:
                    admin._id,

                name:
                    admin.name,

                email:
                    admin.email,

                role:
                    admin.role,

                status:
                    admin.status

            }

        });


    } catch (error) {

        console.error(
            "Admin Login Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during admin login."

        });

    }

};


// ==========================================
// DELETE USER
// ==========================================

const deleteUser = async (req, res) => {

    try {

        const { id } =
            req.params;


        const deletedUser =
            await User.findByIdAndDelete(id);


        if (!deletedUser) {

            return res.status(404).json({

                success: false,

                message:
                    "User not found."

            });

        }


        res.status(200).json({

            success: true,

            message:
                "User deleted successfully."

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
                activities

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

    loginAdmin,

    getAllUsers,

    deleteUser,

    getLoginActivities,

    getTodayLogins

};