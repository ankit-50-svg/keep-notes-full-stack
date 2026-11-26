const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        userName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
            default: null
        },
        category: {
            type: String,
            enum: ["general", "bug", "feature", "design"],
            default: "general"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
