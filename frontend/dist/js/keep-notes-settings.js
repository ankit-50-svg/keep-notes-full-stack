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
        html.kn-dark .label-card,
        html.kn-dark .deleted-card,
        html.kn-dark .note-card,
        html.kn-dark .note-item { border: 1px solid #3b4248 !important; }
        html.kn-dark .label-delete-btn,
        html.kn-dark .label-archive-btn,
        html.kn-dark .delete-btn,
        html.kn-dark .action-btn { background: #171b1f !important; color: #e8eaed !important; border-color: #4a5259 !important; }
        html.kn-dark .setting-info span, html.kn-dark .page-title p, html.kn-dark .main-header p,
        html.kn-dark .section-header p, html.kn-dark .top-menu a, html.kn-dark .sidebar-item,
        html.kn-dark .reminder-content p { color: #b4bbc2 !important; }
        html.kn-dark input:not([type="checkbox"]), html.kn-dark textarea, html.kn-dark select,
        html.kn-dark .setting-select { background: #171b1f !important; color: #e8eaed !important; border-color: #4a5259 !important; }
        html.kn-dark select option { background: #171b1f !important; color: #ffffff !important; }
        html.kn-dark h1, html.kn-dark h2, html.kn-dark h3, html.kn-dark h4,
        html.kn-dark strong, html.kn-dark p, html.kn-dark small,
        html.kn-dark label, html.kn-dark span, html.kn-dark a { color: #e8eaed !important; }
        html.kn-dark .setting-info span, html.kn-dark .section-header p,
        html.kn-dark .page-title p, html.kn-dark .top-menu a,
        html.kn-dark .sidebar-item, html.kn-dark .account-email { color: #c7ccd1 !important; }
        html.kn-dark .btn-secondary, html.kn-dark .setting-select { background: #171b1f !important; color: #ffffff !important; }
        html.kn-dark .top-navbar,
        html.kn-dark .topbar,
        html.kn-dark .sidebar,
        html.kn-dark .main-content,
        html.kn-dark .content,
        html.kn-dark .main,
        html.kn-dark .section,
        html.kn-dark .profile-card,
        html.kn-dark .details-card,
        html.kn-dark .help-card,
        html.kn-dark .faq,
        html.kn-dark .feedback,
        html.kn-dark .archive-container,
        html.kn-dark .empty-state,
        html.kn-dark .reminder-card,
        html.kn-dark .stat-card,
        html.kn-dark .modal,
        html.kn-dark .note-editor,
        html.kn-dark .search-container,
        html.kn-dark .add-note-card { background: #22282d !important; color: #f1f3f4 !important; border-color: #3b4248 !important; }
        html.kn-dark .page-label,
        html.kn-dark .intro-label,
        html.kn-dark .section-label,
        html.kn-dark .page-header h1,
        html.kn-dark .main-header h1,
        html.kn-dark .intro h1,
        html.kn-dark .profile-card h2,
        html.kn-dark .details-header h2,
        html.kn-dark .help-card h3,
        html.kn-dark .feedback h2,
        html.kn-dark .section-title,
        html.kn-dark .faq-question,
        html.kn-dark .reminder-content h3,
        html.kn-dark .section-heading h2,
        html.kn-dark .modal-header h2,
        html.kn-dark .empty-state h3 { color: #ffffff !important; }
        html.kn-dark .page-header p,
        html.kn-dark .main-header p,
        html.kn-dark .intro p,
        html.kn-dark .profile-card .email,
        html.kn-dark .details-header p,
        html.kn-dark .help-card p,
        html.kn-dark .feedback p,
        html.kn-dark .faq-answer,
        html.kn-dark .form-group label,
        html.kn-dark .input-note,
        html.kn-dark .header-date,
        html.kn-dark .archive-count,
        html.kn-dark .stat-title,
        html.kn-dark .section-heading span,
        html.kn-dark .empty-state p,
        html.kn-dark .reminder-content p,
        html.kn-dark .modal-label,
        html.kn-dark .sidebar-item,
        html.kn-dark .top-menu a,
        html.kn-dark .topbar a { color: #c7ccd1 !important; }
        html.kn-dark .faq-item,
        html.kn-dark .faq-question,
        html.kn-dark .setting-row,
        html.kn-dark .section-header,
        html.kn-dark .profile-card,
        html.kn-dark .details-card,
        html.kn-dark .help-card,
        html.kn-dark .feedback,
        html.kn-dark .archive-header,
        html.kn-dark .archive-container { border-color: #3b4248 !important; }
        html.kn-dark .faq-question,
        html.kn-dark .faq-answer,
        html.kn-dark .feedback textarea,
        html.kn-dark .form-group input,
        html.kn-dark .form-group textarea,
        html.kn-dark .search-container input,
        html.kn-dark .search,
        html.kn-dark .sms-phone-input { background: #171b1f !important; color: #ffffff !important; border-color: #4a5259 !important; }
        html.kn-dark .faq-question:hover { background: #2a3036 !important; }
        html.kn-dark input::placeholder,
        html.kn-dark textarea::placeholder,
        html.kn-dark .search-container input::placeholder { color: #aeb5bc !important; }
        html.kn-dark .add-note-card,
        html.kn-dark .add-note-card * { color: #f1f3f4 !important; }
        html.kn-dark .sidebar-item.active,
        html.kn-dark .sidebar-item.active *,
        html.kn-dark .nav-item.active,
        html.kn-dark .nav-item.active * { color: #202124 !important; }
        html.kn-dark .label-card.theme-white { background: #2b3137 !important; color: #f4f7fb !important; }
        html.kn-dark .label-card.theme-blue { background: #243b55 !important; color: #f4f7fb !important; }
        html.kn-dark .label-card.theme-navy { background: #24344d !important; color: #f4f7fb !important; }
        html.kn-dark .label-card.theme-green { background: #2e4d45 !important; color: #f4f7fb !important; }
        html.kn-dark .label-card.theme-red { background: #4a3030 !important; color: #f4f7fb !important; }
        html.kn-dark .label-card.theme-gold { background: #4a4028 !important; color: #f4f7fb !important; }
        html.kn-dark .label-card .label-card-title,
        html.kn-dark .label-card .label-card-line { color: inherit !important; }
        html.kn-dark .deleted-card:not(.label-deleted) { background: #22282d !important; color: #f1f3f4 !important; }
        html.kn-dark .label-deleted.theme-white { background: #2b3137 !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted.theme-blue { background: #243b55 !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted.theme-navy { background: #24344d !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted.theme-green { background: #2e4d45 !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted.theme-red { background: #4a3030 !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted.theme-gold { background: #4a4028 !important; color: #f4f7fb !important; }
        html.kn-dark .label-deleted .note-content h3,
        html.kn-dark .label-deleted .note-content p { color: inherit !important; }
        html.kn-dark .deleted-card .deleted-date { color: #c7ccd1 !important; }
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