const SystemSettings = require("../models/SystemSettings");

const CACHE_TTL_MS = 15 * 1000;
const DEFAULT_SETTINGS = {
    applicationName: "Keep Notes",
    environment: "development",
    defaultUserRole: "user",
    allowRegistration: true,
    maintenanceMode: false
};

let cachedSettings = null;
let cachedAt = 0;

function normalizeSettings(settings) {
    return {
        applicationName: settings?.applicationName || DEFAULT_SETTINGS.applicationName,
        environment: settings?.environment === "production" ? "production" : "development",
        defaultUserRole: "user",
        allowRegistration: settings?.allowRegistration !== false,
        maintenanceMode: settings?.maintenanceMode === true
    };
}

async function getSystemSettings() {
    if (cachedSettings && Date.now() - cachedAt < CACHE_TTL_MS) {
        return { ...cachedSettings };
    }

    const storedSettings = await SystemSettings.findOne({ key: "global" }).lean();
    cachedSettings = normalizeSettings(storedSettings);
    cachedAt = Date.now();
    return { ...cachedSettings };
}

async function saveSystemSettings(updates) {
    const settings = await SystemSettings.findOneAndUpdate(
        { key: "global" },
        {
            $set: updates,
            $setOnInsert: { key: "global" }
        },
        {
            returnDocument: "after",
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    ).lean();

    clearSystemSettingsCache();
    cachedSettings = normalizeSettings(settings);
    cachedAt = Date.now();
    return { ...cachedSettings };
}

function clearSystemSettingsCache() {
    cachedSettings = null;
    cachedAt = 0;
}

module.exports = {
    getSystemSettings,
    saveSystemSettings,
    clearSystemSettingsCache
};
