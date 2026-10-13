(function () {
    const heartbeatIntervalMs = 45 * 1000;
    let heartbeatInProgress = false;

    async function refreshSession() {
        const token = localStorage.getItem("token");
        if (!token || heartbeatInProgress) return;

        heartbeatInProgress = true;
        try {
            const response = await fetch("/api/auth/heartbeat", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.replace("/login.html");
            }
        } catch (error) {
            console.error("Session heartbeat failed:", error);
        } finally {
            heartbeatInProgress = false;
        }
    }

    refreshSession();
    window.setInterval(refreshSession, heartbeatIntervalMs);
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") refreshSession();
    });
})();
