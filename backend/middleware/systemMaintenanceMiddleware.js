const { getSystemSettings } = require("../services/systemSettings");

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function sendMaintenancePage(res, applicationName, message) {
    return res.status(503).type("html").send(`<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(applicationName)} - Maintenance</title>
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: #f8f9fa; color: #202124; font-family: Arial, sans-serif; text-align: center; }
        main { max-width: 520px; padding: 36px; border-radius: 16px; background: #fff; box-shadow: 0 8px 28px rgba(0,0,0,.1); }
        h1 { margin-top: 0; } p { line-height: 1.6; color: #5f6368; }
    </style>
</head>
<body><main><h1>${escapeHtml(applicationName)} is under maintenance</h1><p>${escapeHtml(message)}</p><p>Please try again shortly.</p></main></body>
</html>`);
}

async function systemMaintenanceMiddleware(req, res, next) {
    const requestPath = req.path.toLowerCase();
    if (requestPath === "/admin" || requestPath.startsWith("/admin/")) {
        return next();
    }

    const isApiRequest = requestPath.startsWith("/api/");
    const isUserPage = (req.method === "GET" || req.method === "HEAD") &&
        (requestPath === "/" || requestPath.endsWith(".html"));
    if (!isApiRequest && !isUserPage) {
        return next();
    }

    try {
        const settings = await getSystemSettings();
        if (!settings.maintenanceMode) {
            return next();
        }

        if (isApiRequest) {
            return res.status(503).json({
                success: false,
                maintenanceMode: true,
                message: `${settings.applicationName} is temporarily under maintenance. Please try again shortly.`
            });
        }

        return sendMaintenancePage(
            res,
            settings.applicationName,
            "We are performing scheduled maintenance."
        );
    } catch (error) {
        console.error("System Maintenance Check Error:", error);
        if (isApiRequest) {
            return res.status(503).json({
                success: false,
                message: "System settings are temporarily unavailable."
            });
        }
        return sendMaintenancePage(
            res,
            "Keep Notes",
            "System availability is temporarily being checked."
        );
    }
}

module.exports = systemMaintenanceMiddleware;
