(function () {
    const logoutLink = document.getElementById("adminLogoutButton");
    if (!logoutLink) return;

    const label = logoutLink.querySelector(".menu-text") ||
        Array.from(logoutLink.children).find(child =>
            child.tagName === "SPAN" && !child.classList.contains("menu-icon")
        );
    const originalLabel = label ? label.textContent.trim() : "Log out";

    logoutLink.addEventListener("click", async function (event) {
        event.preventDefault();
        if (logoutLink.getAttribute("aria-disabled") === "true") return;

        const token = localStorage.getItem("adminToken");
        if (!token) {
            localStorage.removeItem("admin");
            window.location.replace("/admin/admin-login.html");
            return;
        }

        logoutLink.setAttribute("aria-disabled", "true");
        logoutLink.style.pointerEvents = "none";
        if (label) label.textContent = "Logging out…";

        try {
            const response = await fetch("/admin/security/logout", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });

            if (response.status === 401) {
                localStorage.removeItem("adminToken");
                localStorage.removeItem("admin");
                window.location.replace("/admin/admin-login.html");
                return;
            }

            const contentType = response.headers.get("content-type") || "";
            if (!contentType.toLowerCase().includes("application/json")) {
                throw new Error(`Logout service returned an unexpected response (HTTP ${response.status}).`);
            }

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || `Could not log out (HTTP ${response.status}).`);
            }

            localStorage.removeItem("adminToken");
            localStorage.removeItem("admin");
            window.location.replace("/admin/admin-login.html");
        } catch (error) {
            console.error("Admin Logout Error:", error);
            alert(error.message || "Could not log out. Please try again.");
            logoutLink.removeAttribute("aria-disabled");
            logoutLink.style.pointerEvents = "";
            if (label) label.textContent = originalLabel;
        }
    });
})();
