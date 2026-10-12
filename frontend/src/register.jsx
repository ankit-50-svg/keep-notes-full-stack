import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../assets/css/index.css";
import "./register.css";

function Register() {
    const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [visiblePasswords, setVisiblePasswords] = useState({ password: false, confirmPassword: false });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState({ text: "", type: "" });
    const [submitting, setSubmitting] = useState(false);
    const [created, setCreated] = useState(false);

    const strength = form.password.length === 0
        ? { width: "0", className: "", label: "Use at least 8 characters" }
        : form.password.length < 8
            ? { width: "30%", className: "weak", label: "Weak" }
            : form.password.length < 12
                ? { width: "65%", className: "medium", label: "Medium" }
                : { width: "100%", className: "strong", label: "Strong" };

    function updateField(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: "" }));
    }

    function togglePassword(field) {
        setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage({ text: "", type: "" });

        const nextErrors = {};
        const name = form.name.trim();
        const email = form.email.trim();

        if (name.length < 2) nextErrors.name = "Please enter your full name.";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (form.password.length < 8) {
            nextErrors.password = "Password must contain at least 8 characters.";
        }
        if (form.password !== form.confirmPassword) {
            nextErrors.confirmPassword = "Passwords do not match.";
        }
        if (!termsAccepted) nextErrors.terms = "Please accept the Terms & Conditions.";

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        setSubmitting(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password: form.password })
            });
            const data = await response.json();

            if (data.success) {
                setCreated(true);
                setMessage({ text: data.message || "Registration successful.", type: "success" });
                window.setTimeout(() => window.location.assign("/login.html"), 1000);
            } else {
                setMessage({ text: data.message || "Unable to create your account.", type: "error" });
                setSubmitting(false);
            }
        } catch (error) {
            setMessage({ text: "Unable to connect to the Node.js server.", type: "error" });
            setSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-showcase">
                <div className="showcase-content">
                    <a className="brand" href="/">
                        <span className="brand-icon">K</span>
                        <span>Keep Notes</span>
                    </a>
                    <div className="showcase-main">
                        <span className="showcase-label">✦ YOUR IDEAS, ORGANIZED</span>
                        <h1>Start keeping <span>better notes.</span></h1>
                        <p>
                            Create your free Keep Notes account and bring your ideas,
                            tasks, reminders and important information together in one place.
                        </p>
                        <div className="showcase-features">
                            <div className="showcase-feature"><span>✓</span><p>Quickly create and manage notes</p></div>
                            <div className="showcase-feature"><span>✓</span><p>Search and organize your ideas</p></div>
                            <div className="showcase-feature"><span>✓</span><p>Keep important notes within reach</p></div>
                        </div>
                    </div>
                    <div className="showcase-footer">
                        <span>© 2026 Keep Notes</span>
                        <a href="/need.html">Need help?</a>
                    </div>
                </div>
            </section>

            <section className="auth-form-section">
                <div className="auth-form-container">
                    <div className="mobile-brand">
                        <a href="/" className="brand">
                            <span className="brand-icon">K</span>
                            <span>Keep Notes</span>
                        </a>
                    </div>
                    <div className="form-heading">
                        <span className="form-label">GET STARTED</span>
                        <h2>Create your account</h2>
                        <p>Start organizing your notes in just a few seconds.</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit} noValidate>
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text" id="name" name="name" placeholder="Enter your full name"
                                    autoComplete="name" value={form.name} onChange={updateField} required
                                    aria-describedby="nameError"
                                />
                            </div>
                            <small className="field-error" id="nameError">{errors.name}</small>
                        </div>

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
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={visiblePasswords.password ? "text" : "password"}
                                    id="password" name="password" placeholder="Create a password"
                                    autoComplete="new-password" value={form.password} onChange={updateField} required
                                    aria-describedby="strengthText passwordError"
                                />
                                <button
                                    type="button" className="password-toggle"
                                    aria-label={visiblePasswords.password ? "Hide password" : "Show password"}
                                    onClick={() => togglePassword("password")}
                                >{visiblePasswords.password ? "🙈" : "👁"}</button>
                            </div>
                            <div className="password-strength">
                                <div className="strength-bar">
                                    <span className={strength.className} style={{ width: strength.width }} />
                                </div>
                                <span className={strength.className} id="strengthText">{strength.label}</span>
                            </div>
                            <small className="field-error" id="passwordError">{errors.password}</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔐</span>
                                <input
                                    type={visiblePasswords.confirmPassword ? "text" : "password"}
                                    id="confirmPassword" name="confirmPassword"
                                    placeholder="Confirm your password" autoComplete="new-password"
                                    value={form.confirmPassword} onChange={updateField} required
                                    aria-describedby="confirmPasswordError"
                                />
                                <button
                                    type="button" className="password-toggle"
                                    aria-label={visiblePasswords.confirmPassword ? "Hide password" : "Show password"}
                                    onClick={() => togglePassword("confirmPassword")}
                                >{visiblePasswords.confirmPassword ? "🙈" : "👁"}</button>
                            </div>
                            <small className="field-error" id="confirmPasswordError">{errors.confirmPassword}</small>
                        </div>

                        <div className="terms">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox" id="terms" name="terms" checked={termsAccepted}
                                    onChange={(event) => setTermsAccepted(event.target.checked)} required
                                />
                                <span className="custom-checkbox" />
                                <span>
                                    I agree to the <a href="/trem.html">Terms &amp; Conditions</a> and{" "}
                                    <a href="/privcay.html">Privacy Policy</a>.
                                </span>
                            </label>
                            <small className="field-error" id="termsError">{errors.terms}</small>
                        </div>

                        <button type="submit" className="btn-register" disabled={submitting || created}>
                            <span>{created ? "Account Created" : submitting ? "Creating Account..." : "Create Account"}</span>
                            {!submitting && !created && <span>→</span>}
                        </button>
                        <div className={`form-message${message.type ? ` ${message.type}` : ""}`} role="alert" aria-live="polite">
                            {message.text}
                        </div>
                    </form>

                    <div className="login-link">
                        <span>Already have an account?</span>
                        <a href="/login.html">Sign in</a>
                    </div>
                    <div className="secure-note">
                        <span>🔒</span>
                        <span>Your account information is securely protected.</span>
                    </div>
                </div>
            </section>
        </main>
    );
}

createRoot(document.getElementById("root")).render(<Register />);