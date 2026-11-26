const express = require("express");

const {
    register,
    login,
    heartbeat,
    logout,
    changePassword,
    requestPasswordReset,
    resetPassword,
    deleteAccount
} = require("../controllers/authcontroller");

const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();


// REGISTER
router.post("/register", register);


// LOGIN
router.post("/login", login);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

router.post("/heartbeat", authMiddleware, heartbeat);
<<<<<<< HEAD
router.post("/change-password", authMiddleware, changePassword);
=======
>>>>>>> 300cb04e8b422e0fe186c36e5bf8005dde092677

// LOGOUT
router.post("/logout", authMiddleware, logout);

router.delete("/delete-account", authMiddleware, deleteAccount);


module.exports = router;
