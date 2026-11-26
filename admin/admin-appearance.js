(function () {
    const token = localStorage.getItem("adminToken");
    const cacheKey = "adminAppearancePreferences";
    const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const style = document.createElement("style");
    style.textContent = `
        @media (min-width: 801px) {
            body[data-sidebar-mode="compact"] .sidebar {
                width: 76px !important;
                padding-left: 9px !important;
                padding-right: 9px !important;
            }
            body[data-sidebar-mode="compact"] .sidebar .brand {
                justify-content: center !important;
                padding-left: 0 !important;
                padding-right: 0 !important;
            }
            body[data-sidebar-mode="compact"] .sidebar .brand > :not(.brand-icon),
            body[data-sidebar-mode="compact"] .sidebar .sidebar-title,
            body[data-sidebar-mode="compact"] .sidebar .menu-item > span:not(.menu-icon) {
                display: none !important;
            }
            body[data-sidebar-mode="compact"] .sidebar .menu-item {
                justify-content: center !important;
                gap: 0 !important;
                padding-left: 10px !important;
                padding-right: 10px !important;
            }
            body[data-sidebar-mode="compact"] .sidebar .sidebar-bottom {
                left: 8px !important;
                right: 8px !important;
            }
            body[data-sidebar-mode="compact"] main.main {
                margin-left: 76px !important;
            }
        }

        body[data-theme="dark"] {
            background: #111820 !important;
            color: #e8eaed !important;
        }
        body[data-theme="dark"] .sidebar,
        body[data-theme="dark"] .topbar,
        body[data-theme="dark"] .card,
        body[data-theme="dark"] .users-card,
        body[data-theme="dark"] .settings-card,
        body[data-theme="dark"] .settings-menu,
        body[data-theme="dark"] .stat-card,
        body[data-theme="dark"] .table-wrapper,
        body[data-theme="dark"] .table-container,
        body[data-theme="dark"] .table-wrap,
        body[data-theme="dark"] .feedback-list,
        body[data-theme="dark"] .feedback-item,
        body[data-theme="dark"] .feedback-tag,
        body[data-theme="dark"] .activity-item,
        body[data-theme="dark"] .activity,
        body[data-theme="dark"] .date,
        body[data-theme="dark"] .chart,
        body[data-theme="dark"] .quick-action,
        body[data-theme="dark"] .back-btn,
        body[data-theme="dark"] .empty-state,
        body[data-theme="dark"] .pagination,
        body[data-theme="dark"] .pagination-info,
        body[data-theme="dark"] .page-btn,
        body[data-theme="dark"] .settings-content,
        body[data-theme="dark"] .settings-panel,
        body[data-theme="dark"] .setting-option,
        body[data-theme="dark"] .security-item,
        body[data-theme="dark"] .add-user-form,
        body[data-theme="dark"] .filters,
        body[data-theme="dark"] .filter-bar,
        body[data-theme="dark"] .danger-card,
        body[data-theme="dark"] .sessions-modal,
        body[data-theme="dark"] .modal,
        body[data-theme="dark"] .session-row,
        body[data-theme="dark"] .modal-content,
        body[data-theme="dark"] .admin-notification-panel,
        body[data-theme="dark"] .admin-notification-item {
            background-color: #1b222c !important;
            color: #e8eaed !important;
            border-color: #343d49 !important;
        }
        body[data-theme="dark"] .sessions-modal-backdrop,
        body[data-theme="dark"] .modal-overlay {
            background-color: rgba(4, 8, 12, 0.76) !important;
        }
        body[data-theme="dark"] .sessions-modal-header,
        body[data-theme="dark"] .modal-header,
        body[data-theme="dark"] .detail-row,
        body[data-theme="dark"] .session-row {
            border-color: #343d49 !important;
        }
        body[data-theme="dark"] .sessions-modal-close,
        body[data-theme="dark"] .session-revoke,
        body[data-theme="dark"] .close-btn {
            background: #29323e !important;
            color: #e8eaed !important;
            border-color: #414b58 !important;
        }
        body[data-theme="dark"] .modal-user p,
        body[data-theme="dark"] .detail-row span:first-child,
        body[data-theme="dark"] .session-empty,
        body[data-theme="dark"] .session-info {
            color: #aab4c1 !important;
        }
        body[data-theme="dark"] .session-current {
            color: #81c995 !important;
        }
        body[data-theme="dark"] .modal-avatar {
            color: #202124 !important;
        }
        body[data-theme="dark"] .modal-deactivate {
            background: #3a2323 !important;
            color: #ffb4ab !important;
        }
        body[data-theme="dark"] .modal-delete {
            background: #414b58 !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .sidebar .brand-text,
        body[data-theme="dark"] .sidebar .brand-name,
        body[data-theme="dark"] .sidebar .admin-label,
        body[data-theme="dark"] .sidebar .admin-badge {
            color: #e8eaed !important;
        }
        body[data-theme="dark"] .menu-item {
            color: #c4cbd4 !important;
        }
        body[data-theme="dark"] .menu-item:hover {
            background: #29323e !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .menu-item.active {
            background: #4a3a14 !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .settings-tab {
            background: transparent !important;
            color: #c4cbd4 !important;
        }
        body[data-theme="dark"] .settings-tab:hover {
            background: #29323e !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .settings-tab.active {
            background: #4a3a14 !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .main,
        body[data-theme="dark"] .main :not(.status):not(.badge):not(.activity-icon):not(.stat-icon):not(.profile-avatar):not(.user-avatar):not(.feedback-avatar):not(.user-name):not(.user-email):not(.brand-icon):not(.menu-icon):not(button):not(input):not(select):not(textarea) {
            color: #e8eaed !important;
        }
        body[data-theme="dark"] .user-avatar {
            background: #4a3a14 !important;
            color: #ffe08a !important;
        }
        body[data-theme="dark"] .feedback-avatar {
            background: #4a3a14 !important;
            color: #ffe08a !important;
        }
        body[data-theme="dark"] .user-name {
            color: #e8eaed !important;
        }
        body[data-theme="dark"] .user-email {
            color: #aab4c1 !important;
        }
        body[data-theme="dark"] h1,
        body[data-theme="dark"] h2,
        body[data-theme="dark"] h3,
        body[data-theme="dark"] h4,
        body[data-theme="dark"] label,
        body[data-theme="dark"] th,
        body[data-theme="dark"] td,
        body[data-theme="dark"] strong,
        body[data-theme="dark"] .page-title,
        body[data-theme="dark"] .card-title,
        body[data-theme="dark"] .settings-card-title {
            color: #e8eaed !important;
        }
        body[data-theme="dark"] p,
        body[data-theme="dark"] small,
        body[data-theme="dark"] .sidebar-title,
        body[data-theme="dark"] .sidebar-bottom,
        body[data-theme="dark"] .card-description,
        body[data-theme="dark"] .settings-card-description,
        body[data-theme="dark"] .form-help,
        body[data-theme="dark"] .profile-role {
            color: #aab4c1 !important;
        }
        body[data-theme="dark"] input:not([type="checkbox"]):not([type="radio"]),
        body[data-theme="dark"] select,
        body[data-theme="dark"] textarea,
        body[data-theme="dark"] .search-box,
        body[data-theme="dark"] .filter-search,
        body[data-theme="dark"] .filter-select {
            background-color: #141a22 !important;
            color: #e8eaed !important;
            border-color: #414b58 !important;
        }
        body[data-theme="dark"] select option {
            background-color: #141a22;
            color: #e8eaed;
        }
        body[data-theme="dark"] table,
        body[data-theme="dark"] thead,
        body[data-theme="dark"] tbody,
        body[data-theme="dark"] tr,
        body[data-theme="dark"] th,
        body[data-theme="dark"] td {
            background-color: #1b222c !important;
            border-color: #343d49 !important;
        }
        body[data-theme="dark"] button.notification {
            background-color: #1b222c !important;
            color: #e8eaed !important;
            border-color: #414b58 !important;
        }
        body[data-theme="dark"] .admin-notification-item.unread {
            background: #243348 !important;
        }
        body[data-theme="dark"] .back-btn:hover {
            background: #29323e !important;
            border-color: #414b58 !important;
            color: #ffffff !important;
        }
        body[data-theme="dark"] .growth,
        body[data-theme="dark"] .stars {
            color: #202124 !important;
        }
        body[data-theme="dark"] a {
            color: inherit;
        }
    `;
    document.head.appendChild(style);

    function normalizePreferences(preferences) {
        return {
            theme: preferences.theme === "system" ? "system" : "light",
            sidebarMode: preferences.sidebarMode === "compact" ? "compact" : "expanded",
            showIcon: preferences.showIcon !== false
        };
    }

    function applyPreferences(preferences) {
        const normalized = normalizePreferences(preferences);
        const theme = normalized.theme === "system" && darkModeQuery.matches
            ? "dark"
            : "light";

        document.body.dataset.theme = theme;
        document.body.dataset.themePreference = normalized.theme;
        document.body.dataset.sidebarMode = normalized.sidebarMode;

        document.querySelectorAll(".sidebar .menu-item").forEach(function (item) {
            const label = item.querySelector(".menu-text") ||
                Array.from(item.children).find(child =>
                    child.tagName === "SPAN" && !child.classList.contains("menu-icon")
                );
            const text = label ? label.textContent.trim() : item.textContent.trim();
            if (normalized.sidebarMode === "compact" && text) {
                item.title = text;
                item.setAttribute("aria-label", text);
            } else {
                item.removeAttribute("title");
                item.removeAttribute("aria-label");
            }
        });

        try {
            localStorage.setItem(cacheKey, JSON.stringify(normalized));
        } catch (error) {
            console.warn("Could not cache admin appearance preferences:", error);
        }
        return normalized;
    }

    function notifySettings(preferences, eventName) {
        window.dispatchEvent(new CustomEvent(eventName, {
            detail: normalizePreferences(preferences)
        }));
    }

    let activePreferences = { theme: "light", sidebarMode: "expanded", showIcon: true };
    try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) activePreferences = applyPreferences(JSON.parse(cached));
    } catch (error) {
        console.warn("Could not read cached admin appearance preferences:", error);
    }

    darkModeQuery.addEventListener("change", function () {
        if (activePreferences.theme === "system") applyPreferences(activePreferences);
    });

    window.addEventListener("admin-appearance-preferences-updated", function (event) {
        if (event.detail) activePreferences = applyPreferences(event.detail);
    });

    if (!token) return;

    fetch("/admin/appearance", {
        headers: { "Authorization": `Bearer ${token}` }
    })
        .then(async function (response) {
            const contentType = response.headers.get("content-type") || "";
            if (!contentType.toLowerCase().includes("application/json")) {
                throw new Error(`Appearance service returned HTTP ${response.status}.`);
            }
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || `Appearance request failed (HTTP ${response.status}).`);
            }
            activePreferences = applyPreferences(data.preferences);
            notifySettings(activePreferences, "admin-appearance-preferences-loaded");
        })
        .catch(function (error) {
            console.error("Load Admin Appearance Preferences Error:", error);
        });
})();
