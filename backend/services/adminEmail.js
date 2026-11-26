const nodemailer = require("nodemailer");

function createAdminMailer() {
    const host = process.env.SMTP_HOST?.trim();
    const user = process.env.SMTP_USER?.trim();
    const password = process.env.SMTP_PASS;
    const port = Number(process.env.SMTP_PORT || 587);

    if (!host || !user || !password ||
        !Number.isInteger(port) || port < 1 || port > 65535) {
        const error = new Error("Admin security email requires SMTP configuration.");
        error.statusCode = 503;
        throw error;
    }

    return {
        transporter: nodemailer.createTransport({
            host,
            port,
            secure: process.env.SMTP_SECURE === "true",
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
            auth: { user, pass: password }
        }),
        from: process.env.SMTP_FROM?.trim() || user
    };
}

async function sendAdminEmail({ to, subject, text }) {
    const { transporter, from } = createAdminMailer();
    await transporter.sendMail({ from, to, subject, text });
}

module.exports = { createAdminMailer, sendAdminEmail };
