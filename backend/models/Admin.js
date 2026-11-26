const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const notificationPreferencesSchema = new mongoose.Schema(
    {
        newUser: { type: Boolean, default: true },
        feedback: { type: Boolean, default: true },
        failedLogin: { type: Boolean, default: true },
        system: { type: Boolean, default: false },
        showIcon: { type: Boolean, default: true }
    },
    { _id: false }
);

const appearancePreferencesSchema = new mongoose.Schema(
    {
        theme: {
            type: String,
            enum: ["light", "system"],
            default: "light"
        },
        sidebarMode: {
            type: String,
            enum: ["expanded", "compact"],
            default: "expanded"
        }
    },
    { _id: false }
);

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 6
        },

        role: {
            type: String,
            default: "admin"
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },

        twoFactorEnabled: {
            type: Boolean,
            default: false
        },

        loginAlerts: {
            type: Boolean,
            default: false
        },

        notificationPreferences: {
            type: notificationPreferencesSchema,
            default: () => ({})
        },

        appearancePreferences: {
            type: appearancePreferencesSchema,
            default: () => ({})
        },

        twoFactorSetupCodeHash: {
            type: String,
            default: null,
            select: false
        },

        twoFactorSetupExpiresAt: {
            type: Date,
            default: null,
            select: false
        },

        twoFactorSetupAttempts: {
            type: Number,
            default: 0,
            select: false
        },

        twoFactorLoginChallengeHash: {
            type: String,
            default: null,
            select: false
        },

        twoFactorLoginCodeHash: {
            type: String,
            default: null,
            select: false
        },

        twoFactorLoginExpiresAt: {
            type: Date,
            default: null,
            select: false
        },

        twoFactorLoginAttempts: {
            type: Number,
            default: 0,
            select: false
        }
    },
    {
        timestamps: true
    }
);


// PASSWORD HASH
adminSchema.pre("save", async function () {

    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(
        this.password,
        salt
    );
});


// PASSWORD CHECK
adminSchema.methods.comparePassword = async function (enteredPassword) {

    return await bcrypt.compare(
        enteredPassword,
        this.password
    );

};


module.exports = mongoose.model("Admin", adminSchema);