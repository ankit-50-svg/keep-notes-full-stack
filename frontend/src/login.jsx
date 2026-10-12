import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./login.css";

function Login() {
    const [form, setForm] = useState({ email: "", password: "" });
    const [remember, setRemember] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ text: "", type: "" });
    const [submitting, setSubmitting] = useState(false);

    function updateField(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: "" }));
    }

    function showRecoveryMessage(event) {
        event.preventDefault();
        setMessage({ text: "Password recovery will be available soon.", type: "info" });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage({ text: "", type: "" });

        const email = form.email.trim();
        const nextErrors = {};
        if (!email) {
            nextErrors.email = "Please enter your email address.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (!form.password) nextErrors.password = "Please enter your password.";

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        setSubmitting(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password: form.password })
            });
            const data = await response.json();

            if (data.success) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                setMessage({ text: "Login successful! Redirecting...", type: "success" });
                window.setTimeout(() => window.location.assign("/user/dashboard.html"), 1000);
            } else {
                setMessage({ text: data.message || "Invalid email or password.", type: "error" });
                setSubmitting(false);
            }
        } catch (error) {
            setMessage({ text: "Unable to connect to the Node.js server.", type: "error" });
            setSubmitting(false);
        }
    }

    return (
        <main className="login-page">
            <section className="login-showcase">
                <div className="showcase-content">
                    <a className="brand" href="/">
                        <span className="brand-icon">K</span>
                        <span>Keep Notes</span>
                    </a>
                    <div className="showcase-main">
                        <span className="showcase-label">✦ WELCOME BACK</span>
                        <h1>Your notes are <span>waiting for you.</span></h1>
                        <p>
                            Sign in to access your notes, ideas, tasks and reminders from your
                            personal Keep Notes workspace.
                        </p>
                        <div className="showcase-note">
                            <div className="mini-note yellow">
                                <span className="mini-note-pin">📌</span>
                                <strong>Important Ideas</strong>
                                <p>Keep your best ideas organized and easy to find.</p>
                            </div>
                            <div className="mini-note blue">
                                <strong>Today&apos;s Tasks</strong>
                                <p>Finish project documentation and review notes.</p>
                            </div>
                        </div>
                    </div>
                    <div className="showcase-footer">
                        <span>© 2026 Keep Notes</span>
                        <a href="/contact.html">Need help?</a>
                    </div>
                </div>
            </section>

            <section className="login-form-section">
                <div className="login-form-container">
                    <div className="mobile-brand">
                        <a className="brand" href="/">
                            <span className="brand-icon">K</span>
                            <span>Keep Notes</span>
                        </a>
                    </div>
                    <div className="form-heading">
                        <span className="form-label">ACCOUNT LOGIN</span>
                        <h2>Welcome back</h2>
                        <p>Sign in to continue to your notes.</p>
                    </div>

                    <form className="login-form" onSubmit={handleSubmit} noValidate>
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <div className="input-wrapper">
                                <span className="input-icon">✉</span>
                                <input
                                    type="email" id="email" name="email" placeholder="Enter your email"
                                    autoComplete="email" value={form.email} onChange={updateField} required
                                    aria-describedby="emailError"
                                />
                            </div>
                            <small className="field-error" id="emailError">{errors.email}</small>
                        </div>

                        <div className="form-group">
                            <div className="password-label-row">
                                <label htmlFor="password">Password</label>
                                <a href="#forgot-password" onClick={showRecoveryMessage}>Forgot password?</a>
                            </div>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={passwordVisible ? "text" : "password"}
                                    id="password" name="password" placeholder="Enter your password"
                                    autoComplete="current-password" value={form.password} onChange={updateField}
                                    required aria-describedby="passwordError"
                                />
                                <button
                                    type="button" className="password-toggle"
                                    aria-label={passwordVisible ? "Hide password" : "Show password"}
                                    onClick={() => setPasswordVisible((visible) => !visible)}
                                >{passwordVisible ? "🙈" : "👁"}</button>
                            </div>
                            <small className="field-error" id="passwordError">{errors.password}</small>
                        </div>

                        <div className="login-options">
                            <label className="remember-label">
                                <input
                                    type="checkbox" id="remember" name="remember" checked={remember}
                                    onChange={(event) => setRemember(event.target.checked)}
                                />
                                <span className="custom-checkbox" />
                                <span>Remember me</span>
                            </label>
                        </div>

                        <button type="submit" className="btn-login-submit" disabled={submitting}>
                            <span>{submitting ? "Signing In..." : "Sign In"}</span>
                            {!submitting && <span>→</span>}
                        </button>
                        <div className={`form-message${message.type ? ` ${message.type}` : ""}`} role="alert" aria-live="polite">
                            {message.text}
                        </div>
                    </form>

                    <div className="register-link">
                        <span>Don&apos;t have an account?</span>
                        <a href="/register.html">Create an account</a>
                    </div>
                    <div className="secure-note">
                        <span>🔒</span>
                        <span>Your login information is securely protected.</span>
                    </div>
                </div>
            </section>
        </main>
    );
}

createRoot(document.getElementById("root")).render(<Login />);