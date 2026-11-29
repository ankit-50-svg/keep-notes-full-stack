import { useEffect, useState } from "react";

function App() {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }, []);

    return (
        <>
            <header className="navbar">
                <div className="nav-container">
                    <a href="/" className="logo">
                        <span className="logo-icon">K</span>
                        <span className="logo-text">Keep Notes</span>
                    </a>
                    <nav className={`nav-links${menuOpen ? " active" : ""}`}>
                        <a href="/">Home</a>
                        <a href="/about.html">About</a>
                        <a href="/contact.html">Contact</a>
                    </nav>
                    <div className={`nav-buttons${menuOpen ? " active" : ""}`}>
                        <a href="/login.html" className="btn btn-login">Login</a>
                        <a href="/register.html" className="btn btn-primary">Sign in</a>
                    </div>
                    <button
                        className="menu-btn"
                        type="button"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? "×" : "☰"}
                    </button>
                </div>
            </header>

            <main>
                <section className="hero">
                    <div className="hero-container">
                        <div className="hero-content">
                            <div className="badge">✦ Simple. Fast. Organized.</div>
                            <h1>Your ideas, <span>always within reach.</span></h1>
                            <p className="hero-description">
                                Keep Notes helps you capture ideas, tasks, reminders,
                                and important information in one simple and organized
                                workspace.
                            </p>
                            <div className="hero-buttons">
                                <a href="/login.html" className="btn btn-primary btn-large">
                                    Start Taking Notes <span>→</span>
                                </a>
                                <a href="/register.html" className="btn btn-outline btn-large">
                                    Sign In
                                </a>
                            </div>
                            <div className="hero-info">
                                <div className="info-item"><strong>100%</strong><span>Simple</span></div>
                                <div className="info-divider" />
                                <div className="info-item"><strong>Secure</strong><span>Your Notes</span></div>
                                <div className="info-divider" />
                                <div className="info-item"><strong>Fast</strong><span>Access</span></div>
                            </div>
                        </div>

                        <div className="hero-preview">
                            <div className="preview-window">
                                <div className="preview-topbar">
                                    <div className="preview-logo"><span className="small-logo">K</span>Keep Notes</div>
                                    <div className="preview-icons"><span>⌕</span><span>⋮</span></div>
                                </div>
                                <div className="preview-body">
                                    <div className="preview-title">My Notes</div>
                                    <div className="notes-preview">
                                        <article className="note-card note-yellow">
                                            <div className="note-card-header"><h3>Project Ideas</h3><span>📌</span></div>
                                            <p>Build a simple notes application using Node.js and MongoDB.</p>
                                            <small>Today</small>
                                        </article>
                                        <article className="note-card note-blue">
                                            <div className="note-card-header"><h3>Things to Do</h3><span>✓</span></div>
                                            <p>Complete project documentation and prepare presentation.</p>
                                            <small>Today</small>
                                        </article>
                                        <article className="note-card note-green">
                                            <div className="note-card-header"><h3>Ideas</h3><span>💡</span></div>
                                            <p>Create, edit, search and organize notes easily.</p>
                                            <small>Yesterday</small>
                                        </article>
                                    </div>
                                    <button className="floating-add" type="button" aria-label="Get started">+</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="features-section" id="features">
                    <div className="section-container">
                        <div className="section-heading">
                            <h2>Everything you need to <span>stay organized.</span></h2>
                            <p>Keep your thoughts, tasks and ideas organized without unnecessary complexity.</p>
                        </div>
                        <div className="features-grid">
                            <article className="feature-card"><div className="feature-icon">📝</div><h3>Quick Notes</h3><p>Create notes quickly and capture your ideas before you forget them.</p></article>
                            <article className="feature-card"><div className="feature-icon">🔍</div><h3>Easy Search</h3><p>Find your notes instantly using the built-in search functionality.</p></article>
                            <article className="feature-card"><div className="feature-icon">📌</div><h3>Pin Important Notes</h3><p>Keep your most important notes at the top for quick access.</p></article>
                            <article className="feature-card"><div className="feature-icon">🗂️</div><h3>Organize Everything</h3><p>Organize your notes with labels, colors, archive and categories.</p></article>
                        </div>
                    </div>
                </section>

                <section className="how-section" id="how-it-works">
                    <div className="section-container">
                        <div className="section-heading"><h2>Start organizing in <span>three simple steps.</span></h2></div>
                        <div className="steps-grid">
                            <article className="step"><div className="step-number">01</div><h3>Create an Account</h3><p>Register your account and create your personal notes workspace.</p></article>
                            <article className="step"><div className="step-number">02</div><h3>Create Your Notes</h3><p>Add ideas, tasks, reminders and anything important to you.</p></article>
                            <article className="step"><div className="step-number">03</div><h3>Stay Organized</h3><p>Search, edit, pin and manage all your notes from one dashboard.</p></article>
                        </div>
                    </div>
                </section>

                <section className="about-section" id="about">
                    <div className="about-container">
                        <div className="about-content">
                            <h2>A simple place for <span>your thoughts.</span></h2>
                            <p>Keep Notes is designed to make personal note-taking simple, clean and accessible. Whether you're saving an important idea, creating a task list or keeping project information, everything stays in one place.</p>
                        </div>
                        <div className="about-visual"><div className="about-card"><div className="about-card-icon">✦</div><h3>Your Ideas Matter</h3><p>Capture them. Organize them. Keep them.</p></div></div>
                    </div>
                </section>

                <section className="cta-section">
                    <div className="cta-container">
                        <div className="cta-icon">✦</div>
                        <h2>Ready to organize <span>your ideas?</span></h2>
                        <p>Create your free account and start taking better notes.</p>
                        <a href="/register.html" className="btn btn-white btn-large">Get Started →</a>
                    </div>
                </section>
            </main>

            <footer className="footer">
                <div className="footer-container">
                    <div className="footer-brand">
                        <a className="logo" href="/"><span className="logo-icon">K</span><span className="logo-text">Keep Notes</span></a>
                        <p>A simple and organized place for your ideas, tasks and notes.</p>
                    </div>
                    <div className="footer-links">
                        <div><h4>Company</h4><a href="/trem.html">Terms and Conditions</a><a href="/privcay.html">Privacy Policy</a></div>
                        <div><h4>For customers</h4><a href="/how.html">How It Works</a><a href="/Blog.html">Blog</a></div>
                        <div><h4>For partners</h4><a href="/partner.html">Partner Policy</a><a href="/agreement.html">Agreement Policy</a></div>
                    </div>
                </div>
                <div className="footer-bottom"><p>© 2026 Keep Notes. All rights reserved.</p></div>
            </footer>
        </>
    );
}

export default App;
