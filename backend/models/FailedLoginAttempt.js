const mongoose = require("mongoose");

const failedLoginAttemptSchema = new mongoose.Schema(
    {
        identityHash: {
            type: String,
            required: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

failedLoginAttemptSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: 900 }
);

module.exports = mongoose.model("FailedLoginAttempt", failedLoginAttemptSchema);
