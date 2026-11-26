const nodemailer = require("nodemailer");
const Reminder = require("../models/Reminder");
const User = require("../models/User");

async function sendEmail(reminder) {
    const host = process.env.SMTP_HOST?.trim();
    const user = process.env.SMTP_USER?.trim();
    const password = process.env.SMTP_PASS;
    const port = Number(process.env.SMTP_PORT || 587);
    if (!host || !user || !password || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("SMTP is not configured.");
    }

    const recipient = await User.findById(reminder.userId).select("email").lean();
    if (!recipient || !recipient.email) {
        throw new Error("The reminder owner's email address is unavailable.");
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === "true",
        auth: { user, pass: password }
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || user,
        to: recipient.email,
        subject: `Reminder: ${reminder.title}`,
        text: [
            `Your reminder is due now: ${reminder.title}`,
            reminder.description ? `Details: ${reminder.description}` : "",
            `Scheduled for ${reminder.date} at ${reminder.time}.`
        ].filter(Boolean).join("\n\n")
    });
}

async function sendSms(reminder) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_FROM_NUMBER;
    if (!accountSid || !authToken || !fromNumber) {
        throw new Error("Twilio is not configured.");
    }

    const message = [
        `Reminder due now: ${reminder.title}`,
        reminder.description ? `Details: ${reminder.description}` : "",
        `Scheduled for ${reminder.date} at ${reminder.time}.`
    ].filter(Boolean).join("\n");
    const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                To: reminder.phone,
                From: fromNumber,
                Body: message
            })
        }
    );

    if (!response.ok) {
        throw new Error(`Twilio returned HTTP ${response.status}.`);
    }
}

async function deliverReminder(reminder) {
    if (reminder.notificationMethod === "email") {
        await sendEmail(reminder);
        return;
    }
    await sendSms(reminder);
}

async function processDueReminders() {
    const dueReminders = await Reminder.find({
        completed: false,
        deliveryStatus: "pending",
        scheduledAt: { $lte: new Date() }
    }).limit(50).lean();

    for (const dueReminder of dueReminders) {
        const claimed = await Reminder.findOneAndUpdate(
            {
                _id: dueReminder._id,
                completed: false,
                deliveryStatus: "pending",
                scheduledAt: { $lte: new Date() }
            },
            { $set: { deliveryStatus: "sending", deliveryError: "" } },
            { new: true }
        ).lean();
        if (!claimed) continue;

        try {
            await deliverReminder(claimed);
            await Reminder.updateOne(
                { _id: claimed._id, deliveryStatus: "sending" },
                { $set: { deliveryStatus: "sent", deliveryError: "" } }
            );
        } catch (error) {
            console.error(`Reminder delivery failed (${claimed._id}):`, error.message);
            await Reminder.updateOne(
                { _id: claimed._id, deliveryStatus: "sending" },
                {
                    $set: {
                        deliveryStatus: "failed",
                        deliveryError: "Delivery failed. Check the email/SMS server configuration."
                    }
                }
            );
        }
    }
}

function startReminderScheduler() {
    let processing = false;
    const run = async () => {
        if (processing) return;
        processing = true;
        try {
            await processDueReminders();
        } catch (error) {
            console.error("Reminder scheduler failed:", error.message);
        } finally {
            processing = false;
        }
    };

    void run();
    const timer = setInterval(run, 10000);
    if (typeof timer.unref === "function") timer.unref();
}

module.exports = startReminderScheduler;
