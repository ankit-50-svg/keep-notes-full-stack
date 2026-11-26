const {
    getSystemSettings,
    saveSystemSettings,
    clearSystemSettingsCache
} = require("../services/systemSettings");

const settingKeys = [
    "applicationName",
    "environment",
    "defaultUserRole",
    "allowRegistration",
    "maintenanceMode"
];

function validateSettings(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return "System settings must be an object.";
    }

    const keys = Object.keys(input);
    if (keys.length === 0 || keys.some(key => !settingKeys.includes(key))) {
        return "Provide one or more valid system settings.";
    }

    if (Object.prototype.hasOwnProperty.call(input, "applicationName") &&
        (typeof input.applicationName !== "string" ||
            input.applicationName.trim().length < 2 ||
            input.applicationName.trim().length > 60)) {
        return "Application name must be between 2 and 60 characters.";
    }
    if (Object.prototype.hasOwnProperty.call(input, "environment") &&
        !["development", "production"].includes(input.environment)) {
        return "Environment must be Development or Production.";
    }
    if (Object.prototype.hasOwnProperty.call(input, "defaultUserRole") &&
        input.defaultUserRole !== "user") {
        return "The default user role must be User.";
    }
    if (Object.prototype.hasOwnProperty.call(input, "allowRegistration") &&
        typeof input.allowRegistration !== "boolean") {
        return "Allow New Registrations must be true or false.";
    }
    if (Object.prototype.hasOwnProperty.call(input, "maintenanceMode") &&
        typeof input.maintenanceMode !== "boolean") {
        return "Maintenance Mode must be true or false.";
    }

    return null;
}

async function getAdminSystemSettings(req, res) {
    try {
        const settings = await getSystemSettings();
        return res.status(200).json({ success: true, settings });
    } catch (error) {
        console.error("Get Admin System Settings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not load system settings."
        });
    }
}

async function updateAdminSystemSettings(req, res) {
    const validationError = validateSettings(req.body);
    if (validationError) {
        return res.status(400).json({
            success: false,
            message: validationError
        });
    }

    const updates = { ...req.body };
    if (typeof updates.applicationName === "string") {
        updates.applicationName = updates.applicationName.trim();
    }

    try {
        const settings = await saveSystemSettings(updates);
        return res.status(200).json({
            success: true,
            message: "System settings saved.",
            settings
        });
    } catch (error) {
        console.error("Update Admin System Settings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not save system settings."
        });
    }
}

async function clearAdminSystemCache(req, res) {
    try {
        clearSystemSettingsCache();
        return res.status(200).json({
            success: true,
            message: "Cached system settings cleared. No user data was changed."
        });
    } catch (error) {
        console.error("Clear Admin System Cache Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not clear the system settings cache."
        });
    }
}

module.exports = {
    getAdminSystemSettings,
    updateAdminSystemSettings,
    clearAdminSystemCache
};
