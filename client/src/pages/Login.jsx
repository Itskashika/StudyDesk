
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to login. Please check your details.");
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
                        <span className="intro-tag">YOUR PERSONAL STUDY SPACE</span>
                        <h1>Make every<br />study session <span>count.</span></h1>
                        <p className="intro-description">
                            Everything you need to stay organised, learn smarter,
                            and feel confident before your exams — all in one place.
                        </p>

                        <div className="feature-list">
                            <div className="intro-feature">
                                <span className="feature-icon">📚</span>
                                <div>
                                    <h3>All your subjects, organised</h3>
                                    <p>Keep your subjects and units in one place.</p>
                                </div>
                            </div>

                            <div className="intro-feature">
                                <span className="feature-icon">📝</span>
                                <div>
                                    <h3>Your notes, your way</h3>
                                    <p>Write notes and keep your PDFs together.</p>
                                </div>
                            </div>

                            <div className="intro-feature">
                                <span className="feature-icon">✨</span>
                                <div>
                                    <h3>Stay on top of your goals</h3>
                                    <p>Track tasks, deadlines and study progress.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="intro-footer">
                        <span>LEARN · ORGANISE · ACHIEVE</span>
                        <span>Made for your next big goal.</span>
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
                            <span className="form-eyebrow">WELCOME BACK</span>
                            <h2>Good to see you again!</h2>
                            <p>Pick up where your learning journey left off.</p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="auth-field">
                                <label htmlFor="login-email">Email address</label>
                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="login-password">Password</label>
                                <div className="password-wrapper">
                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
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
                            </div>

                            {error && <div className="auth-message auth-error">{error}</div>}

                            <button className="auth-submit" type="submit" disabled={loading}>
                                {loading ? "Signing you in..." : "Login to StudyDesk"}
                                {!loading && <span>→</span>}
                            </button>
                        </form>

                        <div className="auth-switch">
                            New to StudyDesk? <Link to="/register">Create your account</Link>
                        </div>

                        <div className="auth-bottom-note">
                            Your learning journey starts here. 💜
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Login;
