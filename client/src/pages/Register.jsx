
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await register(name, email, password);
            setSuccess("Account created successfully! Redirecting to login...");

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create your account. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-shell">

                <section className="auth-intro">
                    <Link to="/login" className="auth-brand">
                        <span className="brand-symbol">S</span>
                        <span>StudyDesk<span className="brand-dot">.</span></span>
                    </Link>

                    <div className="intro-content">
                        <span className="intro-tag">A FRESH START BEGINS HERE</span>
                        <h1>Your goals.<br />Your notes.<br /><span>Your progress.</span></h1>
                        <p className="intro-description">
                            Build better study habits with a space designed to
                            help you manage your learning without the chaos.
                        </p>

                        <div className="feature-list">
                            <div className="intro-feature">
                                <span className="feature-icon">📖</span>
                                <div>
                                    <h3>Build your study library</h3>
                                    <p>Bring subjects, units and notes together.</p>
                                </div>
                            </div>

                            <div className="intro-feature">
                                <span className="feature-icon">🖍️</span>
                                <div>
                                    <h3>Make PDFs your own</h3>
                                    <p>Read, highlight and annotate your study material.</p>
                                </div>
                            </div>

                            <div className="intro-feature">
                                <span className="feature-icon">🚀</span>
                                <div>
                                    <h3>Make progress visible</h3>
                                    <p>Manage deadlines and celebrate completed tasks.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="intro-footer">
                        <span>LEARN · ORGANISE · ACHIEVE</span>
                        <span>Your space to do better.</span>
                    </div>

                    <div className="intro-decoration intro-decoration-one"></div>
                    <div className="intro-decoration intro-decoration-two"></div>
                </section>

                <section className="auth-form-section">
                    <div className="auth-form-card">
                        <div className="mobile-brand">
                            <span className="brand-symbol">S</span>
                            <span>StudyDesk<span className="brand-dot">.</span></span>
                        </div>

                        <div className="form-heading">
                            <span className="form-eyebrow">GET STARTED</span>
                            <h2>Create your account</h2>
                            <p>Set up your study space. Your journey starts today.</p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="auth-field">
                                <label htmlFor="register-name">Full name</label>
                                <input
                                    id="register-name"
                                    type="text"
                                    placeholder="Enter your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-email">Email address</label>
                                <input
                                    id="register-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-password">Create password</label>
                                <div className="password-wrapper">
                                    <input
                                        id="register-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="At least 6 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={6}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                                <span className="field-hint">Use at least 6 characters.</span>
                            </div>

                            {error && <div className="auth-message auth-error">{error}</div>}
                            {success && <div className="auth-message auth-success">{success}</div>}

                            <button className="auth-submit" type="submit" disabled={loading}>
                                {loading ? "Creating account..." : "Create my StudyDesk account"}
                                {!loading && <span>→</span>}
                            </button>
                        </form>

                        <div className="auth-switch">
                            Already have an account? <Link to="/login">Login</Link>
                        </div>

                        <div className="auth-bottom-note">
                            One organised space. More room to grow. 💜
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Register;
