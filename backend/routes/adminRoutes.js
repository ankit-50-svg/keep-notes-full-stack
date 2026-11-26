const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/adminController");
const {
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
} = require("../controllers/adminSecurityController");
const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const {
    getNotifications,
    updateNotificationPreferences,
    markNotificationRead,
    markAllNotificationsRead,
    publishSystemUpdate
} = require("../controllers/adminNotificationController");
const {
    getAppearanceSettings,
    updateAppearanceSettings
} = require("../controllers/adminAppearanceController");
const {
    getAdminSystemSettings,
    updateAdminSystemSettings,
    clearAdminSystemCache
} = require("../controllers/adminSystemController");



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
router.post("/login/verify-2fa", verifyAdminLoginOtp);
router.get("/security", adminAuthMiddleware, getSecuritySettings);
router.patch("/security/password", adminAuthMiddleware, changeAdminPassword);
router.post("/security/two-factor/setup", adminAuthMiddleware, beginTwoFactorSetup);
router.post("/security/two-factor/verify", adminAuthMiddleware, verifyTwoFactorSetup);
router.post("/security/two-factor/disable", adminAuthMiddleware, disableTwoFactor);
router.patch("/security/preferences", adminAuthMiddleware, updateLoginAlerts);
router.get("/security/sessions", adminAuthMiddleware, getAdminSessions);
router.delete("/security/sessions/:sessionId", adminAuthMiddleware, revokeAdminSession);
router.post("/security/logout", adminAuthMiddleware, logoutAdmin);
router.get("/appearance", adminAuthMiddleware, getAppearanceSettings);
router.patch("/appearance", adminAuthMiddleware, updateAppearanceSettings);
router.get("/system", adminAuthMiddleware, getAdminSystemSettings);
router.patch("/system", adminAuthMiddleware, updateAdminSystemSettings);
router.post("/system/cache/clear", adminAuthMiddleware, clearAdminSystemCache);
router.get("/notifications", adminAuthMiddleware, getNotifications);
router.patch("/notifications/preferences", adminAuthMiddleware, updateNotificationPreferences);
router.patch("/notifications/read-all", adminAuthMiddleware, markAllNotificationsRead);
router.patch("/notifications/:id/read", adminAuthMiddleware, markNotificationRead);
router.post("/notifications/system-update", adminAuthMiddleware, publishSystemUpdate);

// ==========================================
// TODAY'S UNIQUE LOGIN USERS
// ==========================================
router.get("/today-logins", getTodayLogins);

// DELETE USER
router.post("/users", adminAuthMiddleware, createUser);
router.delete("/users/:id", deleteUser);
router.patch("/users/:id/delete", deleteUser);
router.get("/deleted-users", getDeletedUsers);
router.patch("/users/:id/restore", restoreUser);
router.delete("/users/:id/permanent", permanentlyDeleteUser);
router.patch("/users/:id/status", updateUserStatus);

// GET LOGIN ACTIVITIES
router.get("/login-activities", getLoginActivities);
router.get("/feedback", getAllFeedback);

// ==========================================
// GET ALL USERS
// ==========================================

router.get("/users", getAllUsers);


module.exports = router;