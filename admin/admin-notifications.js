(function () {
    const button = document.querySelector("button.notification");
    const token = localStorage.getItem("adminToken");
    if (!button || !token) {
        if (button) button.hidden = true;
        return;
    }

    const style = document.createElement("style");
    style.textContent = `
        .notification[data-unread="false"]::after { display: none !important; }
        .admin-notification-badge {
            position: absolute; top: -5px; right: -7px; min-width: 18px; height: 18px;
            padding: 0 4px; border-radius: 9px; background: #d93025; color: #fff;
            font: 11px/18px Arial, sans-serif; text-align: center;
        }
        .admin-notification-panel {
            position: fixed; top: 72px; right: 24px; z-index: 10000; width: min(360px, calc(100vw - 32px));
            max-height: min(480px, calc(100vh - 100px)); overflow: auto; padding: 16px;
            border: 1px solid #dadce0; border-radius: 12px; background: #fff; color: #202124;
            box-shadow: 0 8px 28px rgba(0,0,0,.18); font: 14px Arial, sans-serif;
        }
        .admin-notification-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
        .admin-notification-header h2 { margin: 0; font-size: 17px; }
        .admin-notification-mark-all { border: 0; background: none; color: #1a73e8; cursor: pointer; }
        .admin-notification-list { display: grid; gap: 8px; margin-top: 12px; }
        .admin-notification-item {
            width: 100%; padding: 10px; border: 1px solid #e8eaed; border-radius: 8px;
            background: #fff; color: inherit; text-align: left; cursor: pointer;
        }
        .admin-notification-item.unread { background: #f1f6fe; }
        .admin-notification-item strong, .admin-notification-item span, .admin-notification-item time {
            display: block; margin-bottom: 5px; overflow-wrap: anywhere;
        }
        .admin-notification-item time, .admin-notification-empty { color: #5f6368; font-size: 12px; }
        .admin-notification-toast-list {
            position: fixed; top: 84px; right: 24px; z-index: 10001;
            display: grid; gap: 8px; width: min(360px, calc(100vw - 32px));
        }
        .admin-notification-toast {
            padding: 12px 14px; border: 1px solid #dadce0; border-radius: 10px;
            background: #fff; color: #202124; box-shadow: 0 8px 28px rgba(0,0,0,.18);
            text-align: left; cursor: pointer;
        }
        .admin-notification-toast strong, .admin-notification-toast span {
            display: block; margin-bottom: 4px; overflow-wrap: anywhere;
        }
        .admin-notification-toast span { color: #5f6368; font-size: 13px; }
    `;
    document.head.appendChild(style);

    button.type = "button";
    button.style.position = "relative";
    button.setAttribute("aria-label", "Admin notifications");
    button.setAttribute("aria-expanded", "false");

    const badge = document.createElement("span");
    badge.className = "admin-notification-badge";
    badge.hidden = true;
    button.appendChild(badge);

    const panel = document.createElement("section");
    panel.className = "admin-notification-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Admin notifications");
    panel.innerHTML = `
        <div class="admin-notification-header">
            <h2>Notifications</h2>
            <button type="button" class="admin-notification-mark-all">Mark all read</button>
        </div>
        <div class="admin-notification-list"></div>
    `;
    document.body.appendChild(panel);

    const toastList = document.createElement("div");
    toastList.className = "admin-notification-toast-list";
    toastList.setAttribute("role", "status");
    toastList.setAttribute("aria-live", "polite");
    document.body.appendChild(toastList);

    const list = panel.querySelector(".admin-notification-list");
    const markAllButton = panel.querySelector(".admin-notification-mark-all");
    let preferences = null;
    let isLoading = false;
    let hasLoadedNotifications = false;
    const knownNotificationIds = new Set();

    async function request(path, method = "GET") {
        const response = await fetch(path, {
            method,
            headers: { "Authorization": `Bearer ${token}` }
        });
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
            throw new Error(`Notification service returned HTTP ${response.status}.`);
        }

        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.message || `Notification request failed (HTTP ${response.status}).`);
        }
        return data;
    }

    function applyPreferences(nextPreferences) {
        preferences = nextPreferences;
        button.hidden = preferences.showIcon === false;
        if (button.hidden) {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
        }
    }

    function showFeedbackToast(notification) {
        const toast = document.createElement("button");
        toast.type = "button";
        toast.className = "admin-notification-toast";

        const title = document.createElement("strong");
        title.textContent = notification.title;
        const message = document.createElement("span");
        message.textContent = notification.message;
        const time = document.createElement("time");
        time.textContent = new Date(notification.createdAt).toLocaleTimeString();
        toast.append(title, message, time);

        toast.addEventListener("click", function () {
            panel.hidden = false;
            button.setAttribute("aria-expanded", "true");
            toast.remove();
        });
        toastList.appendChild(toast);
        window.setTimeout(function () {
            toast.remove();
        }, 8000);
    }

    function announceNewFeedbackNotifications(notifications) {
        const newFeedback = [];

        for (const notification of notifications) {
            if (notification.id && !knownNotificationIds.has(notification.id) &&
                notification.type === "feedback" && !notification.readAt) {
                newFeedback.push(notification);
            }
            if (notification.id) knownNotificationIds.add(notification.id);
        }

        if (hasLoadedNotifications) {
            newFeedback.reverse().forEach(showFeedbackToast);
        }
        hasLoadedNotifications = true;
    }

    function renderNotifications(data) {
        if (data.preferences) applyPreferences(data.preferences);
        const notifications = Array.isArray(data.notifications)
            ? data.notifications
            : [];
        announceNewFeedbackNotifications(notifications);
        const unreadCount = Number(data.unreadCount) || 0;
        button.dataset.unread = String(unreadCount > 0);
        badge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
        badge.hidden = unreadCount === 0;

        list.textContent = "";
        if (notifications.length === 0) {
            const empty = document.createElement("p");
            empty.className = "admin-notification-empty";
            empty.textContent = "No notifications yet.";
            list.appendChild(empty);
            return;
        }

        for (const notification of notifications) {
            const item = document.createElement("button");
            item.type = "button";
            item.className = `admin-notification-item${notification.readAt ? "" : " unread"}`;

            const title = document.createElement("strong");
            title.textContent = notification.title;
            const message = document.createElement("span");
            message.textContent = notification.message;
            const time = document.createElement("time");
            time.dateTime = notification.createdAt;
            time.textContent = new Date(notification.createdAt).toLocaleString();
            item.append(title, message, time);

            item.addEventListener("click", async function () {
                if (!notification.readAt) {
                    try {
                        await request(
                            `/admin/notifications/${encodeURIComponent(notification.id)}/read`,
                            "PATCH"
                        );
                        await loadNotifications();
                    } catch (error) {
                        console.error("Mark Admin Notification Read Error:", error);
                    }
                }
            });
            list.appendChild(item);
        }
    }

    async function loadNotifications() {
        if (isLoading || !localStorage.getItem("adminToken")) return;
        isLoading = true;
        try {
            renderNotifications(await request("/admin/notifications"));
        } catch (error) {
            console.error("Load Admin Notifications Error:", error);
        } finally {
            isLoading = false;
        }
    }

    button.addEventListener("click", async function () {
        if (panel.hidden) {
            await loadNotifications();
            panel.hidden = false;
            button.setAttribute("aria-expanded", "true");
        } else {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
        }
    });

    markAllButton.addEventListener("click", async function () {
        try {
            await request("/admin/notifications/read-all", "PATCH");
            await loadNotifications();
        } catch (error) {
            console.error("Mark All Admin Notifications Read Error:", error);
        }
    });

    document.addEventListener("click", function (event) {
        if (!panel.hidden && !panel.contains(event.target) &&
            !button.contains(event.target)) {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
        }
    });

    window.addEventListener("admin-notification-preferences-updated", function (event) {
        if (event.detail) applyPreferences(event.detail);
    });

    loadNotifications();
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") loadNotifications();
    });
    window.setInterval(function () {
        if (document.visibilityState === "visible") loadNotifications();
    }, 5000);
})();
