
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
    return (
        <div className="home-page">

            {/* NAVBAR */}
            <nav className="home-navbar">
                <Link to="/" className="home-logo">
                    <span className="home-logo-icon">S</span>
                    <span>StudyDesk<span className="home-logo-dot">.</span></span>
                </Link>

                <div className="home-nav-links">
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How it works</a>
                    <a href="#about">About</a>
                </div>

                <div className="home-nav-actions">
                    <Link to="/login" className="home-login-link">Login</Link>
                    <Link to="/register" className="home-nav-cta">
                        Get Started <span>↗</span>
                    </Link>
                </div>
            </nav>

            {/* HERO */}
            <section className="home-hero">
                <div className="home-hero-content">
                    <div className="home-announcement">
                        <span className="announcement-dot"></span>
                        YOUR PERSONAL STUDY SPACE
                    </div>

                    <h1>
                        Study smarter.
                        <br />
                        Stay <span>organised.</span>
                        <br />
                        Achieve more.
                    </h1>

                    <p className="home-hero-description">
                        Meet your new study companion. Organise your subjects,
                        manage notes, annotate PDFs and keep track of your
                        academic goals — all in one place.
                    </p>

                    <div className="home-hero-buttons">
                        <Link to="/register" className="home-primary-btn">
                            Start your journey <span>→</span>
                        </Link>

                        <Link to="/login" className="home-secondary-btn">
                            I already have an account
                        </Link>
                    </div>

                    <div className="home-trust-line">
                        <div className="trust-avatars">
                            <span>📚</span>
                            <span>✏️</span>
                            <span>🎯</span>
                        </div>
                        <p>One space for everything you study.</p>
                    </div>
                </div>

                {/* DASHBOARD PREVIEW */}
                <div className="home-hero-visual">
                    <div className="visual-glow"></div>

                    <div className="preview-window">
                        <div className="preview-topbar">
                            <div className="preview-brand">
                                <span>S</span> StudyDesk
                            </div>
                            <div className="preview-dots">
                                <i></i><i></i><i></i>
                            </div>
                        </div>

                        <div className="preview-body">
                            <aside className="preview-sidebar">
                                <div className="preview-side-active">▦</div>
                                <div>▤</div>
                                <div>✎</div>
                                <div>✓</div>
                            </aside>

                            <div className="preview-main">
                                <div className="preview-welcome">
                                    <div>
                                        <small>YOUR STUDY SPACE</small>
                                        <h3>Hey, learner! 👋</h3>
                                        <p>Ready to make today count?</p>
                                    </div>
                                    <div className="preview-avatar">S</div>
                                </div>

                                <div className="preview-stats">
                                    <div className="preview-stat purple-stat">
                                        <span>📚</span>
                                        <small>Subjects</small>
                                        <strong>06</strong>
                                    </div>
                                    <div className="preview-stat pink-stat">
                                        <span>📝</span>
                                        <small>My Notes</small>
                                        <strong>24</strong>
                                    </div>
                                    <div className="preview-stat mint-stat">
                                        <span>✓</span>
                                        <small>Completed</small>
                                        <strong>18</strong>
                                    </div>
                                </div>

                                <div className="preview-lower">
                                    <div className="preview-panel">
                                        <div className="preview-panel-heading">
                                            <strong>My subjects</strong>
                                            <span>View all →</span>
                                        </div>

                                        <div className="preview-subject">
                                            <span className="subject-emoji">💻</span>
                                            <div>
                                                <strong>Data Structures</strong>
                                                <small>4 units</small>
                                            </div>
                                            <b>→</b>
                                        </div>

                                        <div className="preview-subject">
                                            <span className="subject-emoji">🧠</span>
                                            <div>
                                                <strong>Machine Learning</strong>
                                                <small>5 units</small>
                                            </div>
                                            <b>→</b>
                                        </div>

                                        <div className="preview-subject">
                                            <span className="subject-emoji">⚙️</span>
                                            <div>
                                                <strong>Algorithms</strong>
                                                <small>3 units</small>
                                            </div>
                                            <b>→</b>
                                        </div>
                                    </div>

                                    <div className="preview-panel preview-progress">
                                        <strong>Your progress</strong>
                                        <div className="progress-circle">
                                            <div>
                                                <b>75%</b>
                                                <small>Done</small>
                                            </div>
                                        </div>
                                        <small>Keep going, you're doing great!</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="floating-note floating-note-top">
                        <span>✨</span>
                        Stay on track!
                    </div>

                    <div className="floating-note floating-note-bottom">
                        <span>🎯</span>
                        Goals achieved
                    </div>
                </div>

                <div className="hero-decoration hero-decoration-one"></div>
                <div className="hero-decoration hero-decoration-two"></div>
            </section>

            {/* INTRO STRIP */}
            <section className="home-intro-strip">
                <p>LESS CHAOS. MORE CLARITY. BETTER STUDY SESSIONS.</p>
            </section>

            {/* FEATURES */}
            <section className="home-features section-container" id="features">
                <div className="section-heading">
                    <span className="section-eyebrow">MADE FOR STUDENTS</span>
                    <h2>Everything you need to<br /><span>stay ahead.</span></h2>
                    <p>
                        No more scattered files, forgotten deadlines or messy
                        study material. Bring your academic life together.
                    </p>
                </div>

                <div className="feature-grid">
                    <div className="feature-card feature-purple">
                        <div className="feature-card-icon">📚</div>
                        <span className="feature-number">01</span>
                        <h3>Organise your subjects</h3>
                        <p>
                            Create subjects, divide them into units and keep
                            your learning material neatly organised.
                        </p>
                        <div className="feature-card-art subject-art">
                            <span>📘</span><span>📗</span><span>📙</span>
                        </div>
                    </div>

                    <div className="feature-card feature-pink">
                        <div className="feature-card-icon">📝</div>
                        <span className="feature-number">02</span>
                        <h3>Keep notes in one place</h3>
                        <p>
                            Write your own notes and upload PDFs. Find your
                            study material whenever you need it.
                        </p>
                        <div className="feature-card-art notes-art">
                            <div>✍️ My Notes</div>
                            <div>📄 Unit 01.pdf</div>
                        </div>
                    </div>

                    <div className="feature-card feature-mint">
                        <div className="feature-card-icon">🖍️</div>
                        <span className="feature-number">03</span>
                        <h3>Read and annotate PDFs</h3>
                        <p>
                            Highlight important concepts, underline key points
                            and add comments while studying.
                        </p>
                        <div className="feature-card-art annotation-art">
                            <span>Important concept</span>
                            <span>Remember this!</span>
                        </div>
                    </div>

                    <div className="feature-card feature-yellow">
                        <div className="feature-card-icon">🎯</div>
                        <span className="feature-number">04</span>
                        <h3>Track your tasks</h3>
                        <p>
                            Keep an eye on assignments, priorities and due
                            dates so nothing slips through the cracks.
                        </p>
                        <div className="feature-card-art task-art">
                            <span>✓ Finish assignment</span>
                            <span>○ Revise Unit 2</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="home-how" id="how-it-works">
                <div className="section-container">
                    <div className="section-heading">
                        <span className="section-eyebrow">SIMPLE BY DESIGN</span>
                        <h2>Your study routine,<br /><span>made simpler.</span></h2>
                        <p>Get started in three simple steps.</p>
                    </div>

                    <div className="steps-grid">
                        <div className="step-card">
                            <div className="step-icon">👋</div>
                            <span>STEP 01</span>
                            <h3>Create your space</h3>
                            <p>Sign up and get your own organised study workspace.</p>
                        </div>

                        <div className="step-connector">→</div>

                        <div className="step-card">
                            <div className="step-icon">📂</div>
                            <span>STEP 02</span>
                            <h3>Bring it all together</h3>
                            <p>Add subjects, save notes and upload your study PDFs.</p>
                        </div>

                        <div className="step-connector">→</div>

                        <div className="step-card">
                            <div className="step-icon">🚀</div>
                            <span>STEP 03</span>
                            <h3>Make progress</h3>
                            <p>Manage your tasks and see your learning progress.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ABOUT */}
            <section className="home-about section-container" id="about">
                <div className="about-visual">
                    <div className="about-visual-card">
                        <div className="about-sparkle">✦</div>
                        <div className="about-big-icon">📖</div>
                        <h3>Your space.<br />Your pace.</h3>
                        <p>Make learning feel a little less overwhelming.</p>
                        <div className="about-bottom-label">WELCOME TO STUDYDESK</div>
                    </div>
                </div>

                <div className="about-content">
                    <span className="section-eyebrow">A LITTLE ABOUT US</span>
                    <h2>Because your focus should be on <span>learning.</span></h2>
                    <p>
                        StudyDesk is designed to make student life more
                        manageable. It brings your subjects, notes, PDFs and
                        academic tasks into one organised workspace.
                    </p>
                    <p>
                        Spend less time searching for study material and more
                        time understanding what matters.
                    </p>
                    <Link to="/register" className="about-link">
                        Explore your StudyDesk <span>→</span>
                    </Link>
                </div>
            </section>

            {/* CTA */}
            <section className="home-cta">
                <div className="cta-decoration"></div>
                <span>YOUR NEXT CHAPTER STARTS HERE</span>
                <h2>Ready to make studying<br />feel more <em>organised?</em></h2>
                <p>Create your StudyDesk account and bring your study life together.</p>
                <Link to="/register" className="cta-button">
                    Get started for free <span>↗</span>
                </Link>
                <small>Already a member? <Link to="/login">Login here</Link></small>
            </section>

            {/* FOOTER */}
            <footer className="home-footer">
                <Link to="/" className="home-logo footer-logo">
                    <span className="home-logo-icon">S</span>
                    <span>StudyDesk<span className="home-logo-dot">.</span></span>
                </Link>

                <p>Made to make student life a little easier. 💜</p>

                <div className="footer-links">
                    <a href="#features">Features</a>
                    <a href="#about">About</a>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>

                <small>© {new Date().getFullYear()} StudyDesk. All rights reserved.</small>
            </footer>

        </div>
    );
}

export default Home;
