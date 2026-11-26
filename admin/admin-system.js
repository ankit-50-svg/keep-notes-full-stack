(function () {
    const token = localStorage.getItem("adminToken");
    const originalTitle = document.title;

    async function request(path, method = "GET", payload) {
        const currentToken = localStorage.getItem("adminToken");
        if (!currentToken) {
            throw new Error("Admin session missing. Sign in again to manage system settings.");
        }

        const headers = { "Authorization": `Bearer ${currentToken}` };
        const options = { method, headers };
        if (payload !== undefined) {
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(payload);
        }

        const response = await fetch(path, options);
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
            throw new Error(`System settings service returned HTTP ${response.status}.`);
        }

        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || `System settings request failed (HTTP ${response.status}).`);
        }
        return data;
    }

    function applySettings(settings) {
        const applicationName = settings.applicationName || "Keep Notes";
        document.title = originalTitle.replace(/Keep Notes/g, applicationName);
        document.querySelectorAll(".brand-name, .brand-text").forEach(function (brand) {
            brand.textContent = applicationName;
        });

        const nameInput = document.getElementById("applicationName");
        if (nameInput && document.activeElement !== nameInput) {
            nameInput.value = applicationName;
        }
    }

    function emitSettingsEvent(name, settings) {
        applySettings(settings);
        window.dispatchEvent(new CustomEvent(name, { detail: settings }));
    }

    async function load() {
        const data = await request("/admin/system");
        emitSettingsEvent("admin-system-settings-loaded", data.settings);
        return data.settings;
    }

    async function save(settings) {
        const data = await request("/admin/system", "PATCH", settings);
        emitSettingsEvent("admin-system-settings-updated", data.settings);
        return data;
    }

    async function clearCache() {
        return request("/admin/system/cache/clear", "POST");
    }

    window.AdminSystem = { load, save, clearCache };
    window.addEventListener("admin-system-settings-updated", function (event) {
        if (event.detail) applySettings(event.detail);
    });

    if (token) {
        load().catch(function (error) {
            console.error("Load Admin System Settings Error:", error);
        });
    }
})();
