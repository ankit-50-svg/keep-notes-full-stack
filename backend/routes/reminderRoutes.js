const express = require("express");
const authMiddleware = require("../middleware/authmiddleware");
const Reminder = require("../models/Reminder");

const router = express.Router();

const isValidDate = value =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

const isValidTime = value =>
    typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

function toClientReminder(reminder) {
    return {
        id: Number(reminder.externalId),
        title: reminder.title,
        description: reminder.description,
        date: reminder.date,
        time: reminder.time,
        scheduledAt: reminder.scheduledAt,
        notificationMethod: reminder.notificationMethod,
        phone: reminder.phone,
        completed: reminder.completed,
        deliveryStatus: reminder.deliveryStatus,
        deliveryError: reminder.deliveryError
    };
}

router.get("/", authMiddleware, async (req, res) => {
    try {
        const reminders = await Reminder.find({ userId: req.user.id })
            .sort({ scheduledAt: 1 })
            .lean();
        return res.json({
            success: true,
            reminders: reminders.map(toClientReminder)
        });
    } catch (error) {
        console.error("Could not load reminders:", error.message);
        return res.status(500).json({
            success: false,
            message: "Could not load reminders. Please try again."
        });
    }
});

router.put("/:reminderId", authMiddleware, async (req, res) => {
    const {
        title,
        description = "",
        date,
        time,
        scheduledAt,
        notificationMethod,
        phone = "",
        completed = false
    } = req.body || {};
    const externalId = String(req.params.reminderId || "");
    const scheduledDate = new Date(scheduledAt);

    if (!/^\d{1,15}$/.test(externalId) ||
        typeof title !== "string" || !title.trim() || title.trim().length > 300 ||
        typeof description !== "string" || description.length > 2000 ||
        !isValidDate(date) || !isValidTime(time) ||
        !scheduledAt || Number.isNaN(scheduledDate.getTime()) ||
        !["email", "sms"].includes(notificationMethod) ||
        typeof completed !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "Enter a valid reminder title, date, time, and notification option."
        });
    }

    if (notificationMethod === "sms" &&
        !/^\+[1-9]\d{7,14}$/.test(String(phone || ""))) {
        return res.status(400).json({
            success: false,
            message: "Enter a phone number in international format, such as +14155552671."
        });
    }

    try {
        const reminder = await Reminder.findOneAndUpdate(
            { userId: req.user.id, externalId },
            {
                $set: {
                    title: title.trim(),
                    description: description.trim(),
                    date,
                    time,
                    scheduledAt: scheduledDate,
                    notificationMethod,
                    phone: notificationMethod === "sms" ? phone.trim() : "",
                    completed,
                    deliveryStatus: completed ? "cancelled" : "pending",
                    deliveryError: ""
                }
            },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        ).lean();

        return res.json({ success: true, reminder: toClientReminder(reminder) });
    } catch (error) {
        console.error("Could not save reminder:", error.message);
        return res.status(500).json({
            success: false,
            message: "Could not save the reminder. Please try again."
        });
    }
});

router.delete("/:reminderId", authMiddleware, async (req, res) => {
    const externalId = String(req.params.reminderId || "");
    if (!/^\d{1,15}$/.test(externalId)) {
        return res.status(400).json({ success: false, message: "Invalid reminder." });
    }

    try {
        const reminder = await Reminder.findOneAndDelete({
            userId: req.user.id,
            externalId
        });
        if (!reminder) {
            return res.status(404).json({
                success: false,
                message: "This reminder is no longer available."
            });
        }
        return res.json({ success: true });
    } catch (error) {
        console.error("Could not delete reminder:", error.message);
        return res.status(500).json({
            success: false,
            message: "Could not delete the reminder. Please try again."
        });
    }
});

router.post("/sms", authMiddleware, async (req, res) => {
    const { recipient, title, date, time } = req.body;

    if (!/^\+[1-9]\d{7,14}$/.test(String(recipient || ""))) {
        return res.status(400).json({
            success: false,
            message: "Enter a phone number in international format, such as +14155552671."
        });
    }

    if (!String(title || "").trim()) {
        return res.status(400).json({
            success: false,
            message: "A reminder title is required."
        });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_FROM_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
        return res.status(503).json({
            success: false,
            message: "SMS is not configured yet. Add Twilio credentials to the server environment."
        });
    }

    const message = [
        `Reminder saved: ${String(title).trim().slice(0, 300)}`,
        date && time ? `Due: ${date} at ${time}` : ""
    ].filter(Boolean).join("\n");

    try {
        const response = await fetch(
            `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    To: recipient,
                    From: fromNumber,
                    Body: message
                })
            }
        );

        if (!response.ok) {
            return res.status(502).json({
                success: false,
                message: "The SMS provider could not send the message. Check the Twilio number and account configuration."
            });
        }

        return res.json({ success: true, message: "SMS sent." });
    } catch (error) {
        console.error("SMS delivery failed:", error.message);
        return res.status(502).json({
            success: false,
            message: "Could not reach the SMS provider. Try again later."
        });
    }
});

module.exports = router;