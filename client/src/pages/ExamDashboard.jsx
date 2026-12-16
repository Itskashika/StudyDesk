
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./ExamDashboard.css";

function ExamDashboard() {
    const { token } = useAuth();

    const [subjects, setSubjects] = useState([]);
    const [units, setUnits] = useState([]);
    const [papers, setPapers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) return;

            setLoading(true);
            setError("");

            try {
                const results = await Promise.allSettled([
                    API.get("/subjects", config),
                    API.get("/units", config),
                    API.get("/question-papers", config),
                    API.get("/tasks", config)
                ]);

                const failed = results.some(
                    result => result.status === "rejected"
                );

                if (failed) {
                    setError("Some dashboard information could not be loaded.");
                }

                const getData = (result, key) =>
                    result.status === "fulfilled"
                        ? result.value.data[key] || []
                        : [];

                setSubjects(getData(results[0], "subjects"));
                setUnits(getData(results[1], "units"));
                setPapers(getData(results[2], "questionPapers"));
                setTasks(getData(results[3], "tasks"));

            } catch (err) {
                setError("Unable to load your exam dashboard.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    const allTopics = useMemo(
        () => units.flatMap(unit => unit.topics || []),
        [units]
    );

    const completedTopics = allTopics.filter(
        topic => topic.status === "Completed"
    ).length;

    const revisionTopics = allTopics.filter(
        topic => topic.status === "Needs Revision"
    ).length;

    const totalTopics = allTopics.length;

    const progress = totalTopics
        ? Math.round((completedTopics / totalTopics) * 100)
        : 0;

    const pendingTasks = tasks.filter(
        task => task.status !== "Completed"
    );

    const completedTasks = tasks.filter(
        task => task.status === "Completed"
    );

    const upcomingTasks = pendingTasks
        .filter(task => task.dueDate && new Date(task.dueDate) >= new Date())
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4);

    const getSubjectId = unit =>
        typeof unit.subjectId === "object"
            ? unit.subjectId?._id
            : unit.subjectId;

    const subjectProgress = subjects.map(subject => {
        const subjectUnits = units.filter(
            unit => getSubjectId(unit) === subject._id
        );

        const topics = subjectUnits.flatMap(
            unit => unit.topics || []
        );

        const completed = topics.filter(
            topic => topic.status === "Completed"
        ).length;

        return {
            ...subject,
            total: topics.length,
            completed,
            percentage: topics.length
                ? Math.round((completed / topics.length) * 100)
                : 0
        };
    });

    const formatDate = date => {
        if (!date) return "No due date";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="exam-dashboard-loading">
                Loading your exam dashboard...
            </div>
        );
    }

    return (
        <div className="exam-dashboard">

            <div className="exam-dashboard-hero">
                <div>
                    <span className="qp-eyebrow">YOUR EXAM PREPARATION</span>
                    <h1>Exam Dashboard</h1>
                    <p>
                        One place to see your syllabus progress,
                        practice papers and upcoming study tasks.
                    </p>
                </div>

                <div className="exam-dashboard-hero-icon">🎓</div>
            </div>

            {error && (
                <div className="exam-dashboard-error">{error}</div>
            )}

            <div className="exam-dashboard-stats">

                <div className="exam-stat-card">
                    <span className="exam-stat-icon purple">📚</span>
                    <p>Subjects</p>
                    <h2>{subjects.length}</h2>
                    <small>Your learning subjects</small>
                </div>

                <div className="exam-stat-card">
                    <span className="exam-stat-icon mint">✓</span>
                    <p>Topics Completed</p>
                    <h2>{completedTopics}<small> / {totalTopics}</small></h2>
                    <small>Across all subjects</small>
                </div>

                <div className="exam-stat-card">
                    <span className="exam-stat-icon coral">📝</span>
                    <p>Question Papers</p>
                    <h2>{papers.length}</h2>
                    <small>Saved practice papers</small>
                </div>

                <div className="exam-stat-card">
                    <span className="exam-stat-icon yellow">⏳</span>
                    <p>Pending Tasks</p>
                    <h2>{pendingTasks.length}</h2>
                    <small>{completedTasks.length} tasks completed</small>
                </div>

            </div>

            <div className="exam-dashboard-main-grid">

                <section className="exam-dashboard-panel overall-panel">
                    <div className="exam-panel-heading">
                        <div>
                            <span>YOUR PROGRESS</span>
                            <h2>Overall Preparation</h2>
                        </div>
                        <span className="exam-progress-percent">
                            {progress}%
                        </span>
                    </div>

                    <div className="exam-large-progress">
                        <div style={{ width: `${progress}%` }} />
                    </div>

                    <div className="exam-progress-summary">
                        <span>{completedTopics} topics completed</span>
                        <span>{totalTopics - completedTopics} remaining</span>
                    </div>

                    <div className="exam-progress-breakdown">
                        <div>
                            <span className="breakdown-dot completed-dot" />
                            Completed
                            <strong>{completedTopics}</strong>
                        </div>

                        <div>
                            <span className="breakdown-dot revision-dot" />
                            Needs Revision
                            <strong>{revisionTopics}</strong>
                        </div>

                        <div>
                            <span className="breakdown-dot pending-dot" />
                            Not Completed
                            <strong>{totalTopics - completedTopics}</strong>
                        </div>
                    </div>
                </section>

                <section className="exam-dashboard-panel">
                    <div className="exam-panel-heading">
                        <div>
                            <span>STAY ON TRACK</span>
                            <h2>Task Summary</h2>
                        </div>
                        <span className="exam-panel-emoji">📌</span>
                    </div>

                    <div className="exam-task-summary">
                        <div>
                            <span>Pending tasks</span>
                            <strong>{pendingTasks.length}</strong>
                        </div>
                        <div>
                            <span>Completed tasks</span>
                            <strong>{completedTasks.length}</strong>
                        </div>
                    </div>

                    <div className="exam-task-progress">
                        <div
                            style={{
                                width: `${
                                    tasks.length
                                        ? (completedTasks.length / tasks.length) * 100
                                        : 0
                                }%`
                            }}
                        />
                    </div>

                    <p className="exam-panel-note">
                        Keep completing your tasks to stay exam-ready.
                    </p>
                </section>

            </div>

            <section className="exam-dashboard-panel subject-progress-panel">
                <div className="exam-panel-heading">
                    <div>
                        <span>SUBJECT-WISE OVERVIEW</span>
                        <h2>Your Preparation Progress</h2>
                    </div>
                    <span className="exam-panel-emoji">📖</span>
                </div>

                {subjectProgress.length === 0 ? (
                    <p className="exam-dashboard-empty">
                        Add subjects to see your preparation progress.
                    </p>
                ) : (
                    <div className="exam-subject-progress-list">
                        {subjectProgress.map(subject => (
                            <div
                                className="exam-subject-progress"
                                key={subject._id}
                            >
                                <div className="exam-subject-info">
                                    <div>
                                        <strong>{subject.name}</strong>
                                        <span>
                                            {subject.completed} of {subject.total} topics completed
                                        </span>
                                    </div>

                                    <strong>{subject.percentage}%</strong>
                                </div>

                                <div className="exam-subject-progress-track">
                                    <div
                                        style={{
                                            width: `${subject.percentage}%`
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="exam-dashboard-panel upcoming-panel">
                <div className="exam-panel-heading">
                    <div>
                        <span>DON'T MISS A DEADLINE</span>
                        <h2>Upcoming Tasks</h2>
                    </div>
                    <span className="exam-panel-emoji">🗓️</span>
                </div>

                {upcomingTasks.length === 0 ? (
                    <p className="exam-dashboard-empty">
                        No upcoming tasks with due dates. You're all caught up!
                    </p>
                ) : (
                    <div className="exam-upcoming-list">
                        {upcomingTasks.map(task => (
                            <div className="exam-upcoming-task" key={task._id}>
                                <div className="exam-upcoming-task-icon">✓</div>

                                <div>
                                    <strong>{task.title}</strong>
                                    <span>{task.subjectId?.name || "General task"}</span>
                                </div>

                                <time>{formatDate(task.dueDate)}</time>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
}

export default ExamDashboard;
