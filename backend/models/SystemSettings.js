const mongoose = require("mongoose");

const systemSettingsSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            default: "global"
        },
        applicationName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 60,
            default: "Keep Notes"
        },
        environment: {
            type: String,
            enum: ["development", "production"],
            default: "development"
        },
        defaultUserRole: {
            type: String,
            enum: ["user"],
            default: "user"
        },
        allowRegistration: {
            type: Boolean,
            default: true
        },
        maintenanceMode: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("SystemSettings", systemSettingsSchema);
