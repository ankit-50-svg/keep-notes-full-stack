(function () {
    const resetToken = new URLSearchParams(window.location.search).get("token");
    const forgotForm = document.getElementById("forgotPasswordForm");
    const resetForm = document.getElementById("resetPasswordForm");
    const forgotStatus = document.getElementById("forgotStatus");
    const resetStatus = document.getElementById("resetStatus");

    forgotForm.hidden = Boolean(resetToken);
    resetForm.hidden = !resetToken;

    function showStatus(element, message, success) {
        element.className = `status ${success ? "success" : "error"}`;
        element.textContent = message;
    }

    forgotForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const button = this.querySelector('button[type="submit"]');
        button.disabled = true;
        forgotStatus.className = "status";
        forgotStatus.textContent = "";

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: document.getElementById("resetEmail").value.trim()
                })
            });
            const result = await response.json();
            showStatus(forgotStatus, result.message || "Could not request a reset link.", response.ok);
        } catch (error) {
            console.error("Password reset request failed:", error);
            showStatus(forgotStatus, "Could not connect to the server. Please try again.", false);
        } finally {
            button.disabled = false;
        }
    });

    resetForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const newPassword = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const button = this.querySelector('button[type="submit"]');
        resetStatus.className = "status";
        resetStatus.textContent = "";

        if (newPassword !== confirmPassword) {
            showStatus(resetStatus, "New passwords do not match.", false);
            return;
        }

        button.disabled = true;
        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: resetToken, newPassword, confirmPassword })
            });
            const result = await response.json();
            showStatus(resetStatus, result.message || "Could not reset password.", response.ok);

            if (response.ok) {
                this.reset();
                window.setTimeout(function () {
                    window.location.assign("/login.html");
                }, 1800);
            }
        } catch (error) {
            console.error("Password reset failed:", error);
            showStatus(resetStatus, "Could not connect to the server. Please try again.", false);
        } finally {
            button.disabled = false;
        }
    });
})();
