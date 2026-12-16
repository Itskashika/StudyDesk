
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {
    const { token, user } = useAuth();

    const [statistics, setStatistics] = useState(null);
    const [upcomingTasks, setUpcomingTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await API.get("/dashboard", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setStatistics(response.data.statistics);
                setUpcomingTasks(response.data.upcomingTasks || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchDashboard();
        } else {
            setError("Please log in to view the dashboard.");
            setLoading(false);
        }
    }, [token]);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="dashboard-spinner"></div>
                <p>Getting your study space ready...</p>
            </div>
        );
    }

    if (error) {
        return <div className="dashboard-error">{error}</div>;
    }

    const totalTasks = statistics?.totalTasks ?? 0;
    const completedTasks = statistics?.completedTasks ?? 0;

    const completionPercentage = Math.min(
        100,
        Math.max(0, statistics?.completionPercentage ?? 0)
    );

    const primaryCards = [
        {
            title: "Total Subjects",
            value: statistics?.totalSubjects ?? 0,
            icon: "📚",
            color: "blue",
            link: "/subjects",
            label: "Explore subjects",
        },
        {
            title: "Total Notes",
            value: statistics?.totalNotes ?? 0,
            icon: "📝",
            color: "purple",
            link: "/notes",
            label: "View notes",
        },
        {
            title: "Pending Tasks",
            value: statistics?.pendingTasks ?? 0,
            icon: "⏳",
            color: "orange",
            link: "/tasks",
            label: "View pending",
        },
        {
            title: "Completed Tasks",
            value: completedTasks,
            icon: "✓",
            color: "green",
            link: "/tasks",
            label: "Keep it up",
        },
    ];

    const formatDate = (value) => {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const isOverdue = (task) => {
        if (!task.dueDate || task.status === "Completed") {
            return false;
        }

        const dueDate = new Date(task.dueDate);

        if (Number.isNaN(dueDate.getTime())) {
            return false;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        return dueDate < today;
    };

   
return (
    <div className="dashboard">

        {/* Welcome Hero */}
        <section className="dashboard-welcome">
            <div className="welcome-content">
                <span className="dashboard-subtitle">
                    YOUR LEARNING SPACE ✦
                </span>

                <h1>
                    Hey, {user?.name || "Student"}!
                    <br />
                    Ready to make today count?
                </h1>

                <p>
                    Your goals are waiting. Let's turn small study
                    sessions into big achievements.
                </p>

                <Link to="/tasks" className="welcome-cta">
                    Explore your tasks <span>→</span>
                </Link>
            </div>

            <div className="welcome-visual">
                <div className="welcome-orbit orbit-one"></div>
                <div className="welcome-orbit orbit-two"></div>
                <div className="welcome-emoji">🎓</div>
                <span className="floating-star star-one">✦</span>
                <span className="floating-star star-two">✧</span>
            </div>

            <span className="hero-decoration"></span>
        </section>

        {/* 1. Overview */}
        <section className="dashboard-section">
            <div className="section-banner overview-banner">
                <div className="section-banner-content">
                    <span className="section-eyebrow">THE BIG PICTURE</span>
                    <h2>Your overview</h2>
                    <p>Everything you need to stay on top of your studies.</p>
                </div>

                <Link to="/subjects" className="section-banner-button">
                    Explore subjects <span>→</span>
                </Link>
            </div>

            <div className="stats-grid">
                {primaryCards.map((card, index) => (
                    <Link
                        to={card.link}
                        className={`stat-card ${card.color}`}
                        key={card.title}
                        style={{ animationDelay: `${index * 0.08}s` }}
                    >
                        <div className="stat-card-top">
                            <span>{card.title}</span>
                            <div className="stat-icon">{card.icon}</div>
                        </div>

                        <h3>{card.value}</h3>

                        <div className="stat-card-footer">
                            <span>{card.label}</span>
                            <span className="stat-arrow">↗</span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>

        {/* 2. Study Progress */}
        <section className="dashboard-section">
            <div className="section-banner progress-banner">
                <div className="section-banner-content">
                    <span className="section-eyebrow">KEEP GOING</span>
                    <h2>Your study progress</h2>
                    <p>Every completed task is a step forward.</p>
                </div>

                <div className="banner-progress">
                    <span>YOUR PROGRESS</span>
                    <strong>{completionPercentage}%</strong>
                </div>
            </div>

            <div className="progress-card">
                <div className="progress-top">
                    <div>
                        <span className="progress-label">
                            YOUR TASK COMPLETION
                        </span>
                        <h3>Look at you go! 🚀</h3>
                        <p>
                            {completedTasks} out of {totalTasks} tasks
                            completed
                        </p>
                    </div>

                    <div className="progress-percentage">
                        {completionPercentage}%
                    </div>
                </div>

                <div
                    className="progress-track"
                    role="progressbar"
                    aria-valuenow={completionPercentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label="Task completion"
                >
                    <div
                        className="progress-fill"
                        style={{ width: `${completionPercentage}%` }}
                    />
                </div>

                <div className="task-summary">
                    <div>
                        <span className="summary-dot pending-dot"></span>
                        Pending: {statistics?.pendingTasks ?? 0}
                    </div>

                    <div>
                        <span className="summary-dot overdue-dot"></span>
                        Overdue: {statistics?.overdueTasks ?? 0}
                    </div>

                    <div>
                        <span className="summary-dot completed-dot"></span>
                        Completed: {completedTasks}
                    </div>
                </div>
            </div>
        </section>

        {/* 3. Upcoming Tasks */}
        <section className="dashboard-section">
            <div className="section-banner upcoming-banner">
                <div className="section-banner-content">
                    <span className="section-eyebrow">STAY ON TRACK</span>
                    <h2>Coming up next</h2>
                    <p>Your upcoming study deadlines.</p>
                </div>

                <Link to="/tasks" className="section-banner-button">
                    View all tasks <span>→</span>
                </Link>
            </div>

            <div className="upcoming-tasks-card">
                {upcomingTasks.length === 0 ? (
                    <div className="empty-tasks">
                        <span className="empty-task-icon">🎉</span>
                        <h3>No upcoming tasks!</h3>
                        <p>
                            Your schedule is clear. Add a task when
                            you're ready for your next study goal.
                        </p>

                        <Link to="/tasks" className="primary-action">
                            Create a task
                        </Link>
                    </div>
                ) : (
                    <div className="upcoming-task-list">
                        {upcomingTasks.map((task) => (
                            <div className="upcoming-task" key={task._id}>
                                <div className="task-main">
                                    <h3>{task.title}</h3>
                                    <p>
                                        📚 {task.subjectId?.name || "No subject"}
                                    </p>
                                </div>

                                <div className="task-details">
                                    <span
                                        className={`task-date ${
                                            isOverdue(task) ? "overdue-date" : ""
                                        }`}
                                    >
                                        📅 {formatDate(task.dueDate)}
                                        {isOverdue(task) && " · Overdue"}
                                    </span>

                                    <span
                                        className={`priority-badge ${
                                            task.priority?.toLowerCase() || "medium"
                                        }`}
                                    >
                                        {task.priority || "Medium"}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>

        {/* 4. Quick Actions */}
        <section className="dashboard-section">
            <div className="section-banner shortcuts-banner">
                <div className="section-banner-content">
                    <span className="section-eyebrow">JUMP RIGHT IN</span>
                    <h2>Your shortcuts</h2>
                    <p>Pick up right where you left off.</p>
                </div>

                <Link to="/subjects" className="section-banner-button">
                    Explore workspace <span>→</span>
                </Link>
            </div>

            <div className="quick-actions">
                <Link to="/subjects" className="quick-action">
                    <span className="quick-action-icon">📚</span>
                    <div>
                        <h3>My Subjects</h3>
                        <p>Organize your subjects</p>
                    </div>
                    <span className="action-arrow">↗</span>
                </Link>

                <Link to="/notes" className="quick-action">
                    <span className="quick-action-icon">📝</span>
                    <div>
                        <h3>My Notes</h3>
                        <p>Access your study materials</p>
                    </div>
                    <span className="action-arrow">↗</span>
                </Link>

                <Link to="/tasks" className="quick-action">
                    <span className="quick-action-icon">✓</span>
                    <div>
                        <h3>My Tasks</h3>
                        <p>Plan your study sessions</p>
                    </div>
                    <span className="action-arrow">↗</span>
                </Link>
            </div>
        </section>

    </div>
);

}

export default Dashboard;
