const express = require("express");
const router = express.Router();

const {
    createAdmin,
    loginAdmin,
    getAllUsers,
    deleteUser,
    getLoginActivities,
    getTodayLogins
} = require("../controllers/adminController");



// ==========================================
// ADMIN CREATE
// ==========================================
// ADMIN CREATE
// ==========================================
router.post("/create", createAdmin);

    
// ==========================================
// ADMIN LOGIN
// ==========================================
router.post("/login", loginAdmin);

// ==========================================
// TODAY'S UNIQUE LOGIN USERS
// ==========================================
router.get("/today-logins", getTodayLogins);

// DELETE USER
router.delete("/users/:id", deleteUser);

// GET LOGIN ACTIVITIES
router.get("/login-activities", getLoginActivities);

// ==========================================
// GET ALL USERS
// ==========================================

router.get("/users", getAllUsers);


module.exports = router;