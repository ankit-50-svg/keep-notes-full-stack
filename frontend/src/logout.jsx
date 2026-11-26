import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./logout.css";

function Logout() {
    useEffect(() => {
        let redirectTimer;

        async function endSession() {
            const token = localStorage.getItem("token");

            try {
                if (token) {
                    const response = await fetch("/api/auth/logout", {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    if (!response.ok) {
                        console.error("Logout request failed:", response.status);
                    }
                }
            } catch (error) {
                console.error("Logout request failed:", error);
            } finally {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                redirectTimer = window.setTimeout(() => {
                    window.location.assign("/login.html");
                }, 3000);
            }
        }

        endSession();
        return () => {
            if (redirectTimer) window.clearTimeout(redirectTimer);
        };
    }, []);

    return (
        <main className="logout-container">
            <section className="logout-card">
                <div className="logo">
                    <span className="logo-icon">K</span>
                    <span>Keep Notes</span>
                </div>
                <div className="logout-icon" aria-hidden="true">👋</div>
                <h1>You have been logged out</h1>
                <p className="message">
                    Your Keep Notes session has ended successfully.
                    Thank you for using Keep Notes.
                </p>
                <a href="/login.html" className="login-button">Login Again →</a>
                <p className="redirect-message">Redirecting to login page...</p>
                <div className="footer">© 2026 Keep Notes</div>
            </section>
        </main>
    );
}

createRoot(document.getElementById("root")).render(<Logout />);