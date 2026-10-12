(function () {
    const defaults = {
        theme: "light",
        compactMode: false,
        reminderNotifications: true,
        browserNotifications: false,
        defaultView: "grid",
        confirmDelete: true
    };

    function getUserId() {
        try {
            const user = JSON.parse(localStorage.getItem("user") || "null");
            return user ? String(user._id || user.id || "guest") : "guest";
        } catch (error) {
            return "guest";
        }
    }

    function getStorageKey() {
        return `keepNotesSettings_${getUserId()}`;
    }

    function load() {
        const key = getStorageKey();
        let saved = localStorage.getItem(key);

        if (!saved && getUserId() !== "guest") {
            saved = localStorage.getItem("keepNotesSettings");
            if (saved) {
                localStorage.setItem(key, saved);
                localStorage.removeItem("keepNotesSettings");
            }
        }

        try {
            return saved ? { ...defaults, ...JSON.parse(saved) } : { ...defaults };
        } catch (error) {
            return { ...defaults };
        }
    }

    function save(settings) {
        localStorage.setItem(getStorageKey(), JSON.stringify(settings));
        apply(settings);
    }

    function apply(settings) {
        const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        const dark = settings.theme === "dark" || (settings.theme === "system" && systemDark);

        document.documentElement.classList.toggle("kn-dark", dark);
        document.documentElement.classList.toggle("kn-compact", Boolean(settings.compactMode));
        document.documentElement.classList.toggle("kn-list-view", settings.defaultView === "list");
    }

    const style = document.createElement("style");
    style.textContent = `
        html.kn-dark body { background: #171b1f !important; color: #e8eaed !important; }
        html.kn-dark .top-navbar, html.kn-dark .sidebar, html.kn-dark .section,
        html.kn-dark .labels-container, html.kn-dark .reminder-card, html.kn-dark .stat-card,
        html.kn-dark .modal, html.kn-dark .empty-state, html.kn-dark .search-container,
        html.kn-dark .add-note-card, html.kn-dark .footer { background: #22282d !important; color: #e8eaed !important; border-color: #3b4248 !important; }
        html.kn-dark .main, html.kn-dark .main-content { background: #171b1f !important; color: #e8eaed !important; }
        html.kn-dark .label-item { color: #e8eaed !important; }
        html.kn-dark .setting-info span, html.kn-dark .page-title p, html.kn-dark .main-header p,
        html.kn-dark .section-header p, html.kn-dark .top-menu a, html.kn-dark .sidebar-item,
        html.kn-dark .reminder-content p { color: #b4bbc2 !important; }
        html.kn-dark input:not([type="checkbox"]), html.kn-dark textarea, html.kn-dark select,
        html.kn-dark .setting-select { background: #171b1f !important; color: #e8eaed !important; border-color: #4a5259 !important; }
        html.kn-compact .setting-row { min-height: 56px; padding-top: 10px; padding-bottom: 10px; }
        html.kn-compact .note-card, html.kn-compact .label-card { min-height: 140px; padding: 12px; }
        html.kn-compact .reminder-card { padding: 12px; gap: 10px; }
        html.kn-list-view #notesSection { display: flex; flex-direction: column; }
        html.kn-list-view #notesSection .note-card { min-height: 0; }
        html.kn-list-view #labelsList { display: flex; flex-direction: column; }
    `;
    document.head.appendChild(style);

    window.KeepNotesSettings = { defaults, getStorageKey, load, save, apply };
    apply(load());

    if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
            const settings = load();
            if (settings.theme === "system") apply(settings);
        });
    }
})();