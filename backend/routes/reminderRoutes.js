const express = require("express");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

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