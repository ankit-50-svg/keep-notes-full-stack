const Admin = require("../models/Admin");

const appearanceKeys = ["theme", "sidebarMode", "showIcon"];

function getAppearance(admin) {
    const appearance = admin.appearancePreferences || {};
    const notifications = admin.notificationPreferences || {};
    return {
        theme: appearance.theme === "system" ? "system" : "light",
        sidebarMode: appearance.sidebarMode === "compact" ? "compact" : "expanded",
        showIcon: notifications.showIcon !== false
    };
}

async function getAppearanceSettings(req, res) {
    try {
        const admin = await Admin.findById(req.admin._id)
            .select("appearancePreferences notificationPreferences");
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found."
            });
        }

        return res.status(200).json({
            success: true,
            preferences: getAppearance(admin)
        });
    } catch (error) {
        console.error("Get Admin Appearance Settings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load appearance preferences."
        });
    }
}

async function updateAppearanceSettings(req, res) {
    const preferences = req.body || {};
    const keys = Object.keys(preferences);

    if (keys.length === 0 || keys.some(key => !appearanceKeys.includes(key)) ||
        (Object.hasOwn(preferences, "theme") &&
            !["light", "system"].includes(preferences.theme)) ||
        (Object.hasOwn(preferences, "sidebarMode") &&
            !["expanded", "compact"].includes(preferences.sidebarMode)) ||
        (Object.hasOwn(preferences, "showIcon") &&
            typeof preferences.showIcon !== "boolean")) {
        return res.status(400).json({
            success: false,
            message: "Provide valid theme, sidebar mode or notification icon preferences."
        });
    }

    try {
        const updates = {};
        if (Object.hasOwn(preferences, "theme")) {
            updates["appearancePreferences.theme"] = preferences.theme;
        }
        if (Object.hasOwn(preferences, "sidebarMode")) {
            updates["appearancePreferences.sidebarMode"] = preferences.sidebarMode;
        }
        if (Object.hasOwn(preferences, "showIcon")) {
            updates["notificationPreferences.showIcon"] = preferences.showIcon;
        }

        const admin = await Admin.findByIdAndUpdate(
            req.admin._id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).select("appearancePreferences notificationPreferences");
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Appearance preferences saved.",
            preferences: getAppearance(admin)
        });
    } catch (error) {
        console.error("Update Admin Appearance Settings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not save appearance preferences."
        });
    }
}

module.exports = { getAppearanceSettings, updateAppearanceSettings };
