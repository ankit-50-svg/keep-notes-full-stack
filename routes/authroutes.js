const express = require("express");

const {
    register,
    login,
    logout,
    deleteAccount
} = require("../controllers/authcontroller");

const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();


// REGISTER
router.post("/register", register);


// LOGIN
router.post("/login", login);


// LOGOUT
router.post("/logout", authMiddleware, logout);

router.delete("/delete-account", authMiddleware, deleteAccount);


module.exports = router;