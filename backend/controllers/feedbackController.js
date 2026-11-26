const Feedback = require("../models/Feedback");
const User = require("../models/User");
const { notifyAdmins } = require("../services/adminNotifications");

const submitFeedback = async (req, res) => {
    const message = typeof req.body.message === "string"
        ? req.body.message.trim()
        : "";
    const category = typeof req.body.category === "string"
        ? req.body.category
        : "general";
    const rating = req.body.rating === undefined ||
        req.body.rating === null ||
        req.body.rating === ""
        ? null
        : Number(req.body.rating);

    if (!message) {
        return res.status(400).json({
            success: false,
            message: "Please write your feedback first."
        });
    }

    if (message.length > 5000) {
        return res.status(400).json({
            success: false,
            message: "Feedback must be 5000 characters or fewer."
        });
    }

    if (!["general", "bug", "feature", "design"].includes(category)) {
        return res.status(400).json({
            success: false,
            message: "Please choose a valid feedback category."
        });
    }

    if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
        return res.status(400).json({
            success: false,
            message: "Rating must be between 1 and 5."
        });
    }

    try {
        const user = await User.findById(req.user.id).select("name email");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found. Please log in again."
            });
        }

        const feedback = await Feedback.create({
            userId: user._id,
            userName: user.name,
            email: user.email,
            message,
            rating,
            category
        });

        try {
            const categoryLabels = {
                general: "General",
                bug: "Bug Report",
                feature: "Feature Request",
                design: "Design"
            };
            const ratingText = rating === null ? "Not provided" : `${rating}/5`;
            const notificationPrefix =
                `From: ${user.email} · Category: ${categoryLabels[category]} · Rating: ${ratingText} · Feedback: `;
            const normalizedMessage = message.replace(/\s+/g, " ");
            const previewLength = Math.max(0, 500 - notificationPrefix.length);
            const shouldTruncate = normalizedMessage.length > previewLength;
            const preview = normalizedMessage.slice(
                0,
                shouldTruncate ? Math.max(0, previewLength - 1) : previewLength
            );
            const messageSuffix = shouldTruncate ? "…" : "";

            await notifyAdmins(
                "feedback",
                `New feedback from ${user.name}`.slice(0, 120),
                `${notificationPrefix}${preview}${messageSuffix}`
            );
        } catch (notificationError) {
            console.error("New Feedback Admin Notification Error:", notificationError);
        }

        return res.status(201).json({
            success: true,
            message: "Thank you! Your feedback has been submitted.",
            feedbackId: feedback._id
        });
    } catch (error) {
        console.error("Submit Feedback Error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not submit feedback. Please try again."
        });
    }
};

module.exports = { submitFeedback };
