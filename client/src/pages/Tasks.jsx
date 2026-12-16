
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Tasks.css";

function Tasks() {
    const { token } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [status, setStatus] = useState("Pending");
    const [subjectId, setSubjectId] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);

    const [filterStatus, setFilterStatus] = useState("");
    const [filterPriority, setFilterPriority] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [updatingTaskId, setUpdatingTaskId] = useState(null);

    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // Fetch subjects
    const fetchSubjects = async () => {
        try {
            const response = await API.get("/subjects", config);
            setSubjects(response.data.subjects || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch subjects."
            );
        }
    };

    // Fetch tasks
    const fetchTasks = async () => {
        try {
            const params = {};

            if (filterStatus) params.status = filterStatus;
            if (filterPriority) params.priority = filterPriority;
            if (search.trim()) params.search = search.trim();
            if (sort) params.sort = sort;

            const response = await API.get("/tasks", {
                ...config,
                params,
            });

            setTasks(response.data.tasks || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch tasks."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, [token]);

    // Debounce search so the API is not called for every keystroke
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
        }, 350);

        return () => clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        fetchTasks();
    }, [token, filterStatus, filterPriority, search, sort]);

    // Reset form
    const resetForm = () => {
        setTitle("");
        setDescription("");
        setDueDate("");
        setPriority("Medium");
        setStatus("Pending");
        setSubjectId("");
        setEditingId(null);
        setFormOpen(false);
    };

    const openAddForm = () => {
        resetForm();
        setFormOpen(true);
        setError("");
    };

    // Add or update task
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const taskData = {
            title: title.trim(),
            description: description.trim(),
            dueDate,
            priority,
            status,
            subjectId: subjectId || null,
        };

        try {
            if (editingId) {
                await API.put(
                    `/tasks/${editingId}`,
                    taskData,
                    config
                );
            } else {
                await API.post("/tasks", taskData, config);
            }

            resetForm();
            await fetchTasks();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save task."
            );
        } finally {
            setSaving(false);
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setTitle(task.title || "");
        setDescription(task.description || "");

        if (task.dueDate) {
            const date = new Date(task.dueDate);

            if (!Number.isNaN(date.getTime())) {
                const localDate = new Date(
                    date.getTime() - date.getTimezoneOffset() * 60000
                );

                setDueDate(localDate.toISOString().slice(0, 10));
            } else {
                setDueDate("");
            }
        } else {
            setDueDate("");
        }

        setPriority(task.priority || "Medium");
        setStatus(task.status || "Pending");
        setSubjectId(task.subjectId?._id || task.subjectId || "");
        setEditingId(task._id);
        setFormOpen(true);
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Delete task
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/tasks/${id}`, config);
            await fetchTasks();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete task."
            );
        }
    };
    // Toggle task completion status
const handleToggleComplete = async (task) => {
    const newStatus =
        task.status === "Completed" ? "Pending" : "Completed";

    setUpdatingTaskId(task._id);
    setError("");

    try {
        await API.put(
            `/tasks/${task._id}`,
            { status: newStatus },
            config
        );

        await fetchTasks();
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to update task status."
        );
    } finally {
        setUpdatingTaskId(null);
    }
};

    // Task statistics for the currently displayed results
    const stats = useMemo(() => ({
        total: tasks.length,
        pending: tasks.filter((task) => task.status === "Pending").length,
        completed: tasks.filter((task) => task.status === "Completed").length,
        high: tasks.filter(
            (task) => task.priority === "High" && task.status !== "Completed"
        ).length,
    }), [tasks]);

    const getDueDateInfo = (dateValue) => {
        if (!dateValue) {
            return { label: "No due date", overdue: false };
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return { label: "Invalid date", overdue: false };
        }

        const label = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const due = new Date(date);
        due.setHours(0, 0, 0, 0);

        return {
            label,
            overdue: due < today,
        };
    };

    if (loading) {
        return (
            <div className="tasks-loading">
                <div className="tasks-spinner"></div>
                <p>Getting your tasks ready...</p>
            </div>
        );
    }

    return (
        <div className="tasks-page">

            {/* Page Header */}
            <header className="tasks-header">
                <div>
                    <span className="tasks-eyebrow">
                        PLAN • PREPARE • ACHIEVE
                    </span>
                    <h1>My Tasks <span>✦</span></h1>
                    <p>
                        Stay organized, meet your deadlines and keep moving forward.
                    </p>
                </div>

                <button
                    type="button"
                    className="add-task-trigger"
                    onClick={() =>
                        formOpen && !editingId
                            ? resetForm()
                            : openAddForm()
                    }
                >
                    {formOpen && !editingId ? "✕ Close Form" : "+ Add Task"}
                </button>
            </header>

            {/* Hero */}
            <section className="tasks-hero">
                <div className="tasks-hero-content">
                    <span className="tasks-hero-label">
                        YOUR STUDY GAME PLAN
                    </span>
                    <h2>Small steps. Big achievements.</h2>
                    <p>
                        Turn your exam preparation into manageable tasks
                        and make every study session count.
                    </p>
                </div>
                <div className="tasks-hero-art">✓</div>
            </section>

            {/* Statistics */}
            <section className="task-stats-grid">
                <article className="task-stat-card stat-total">
                    <div className="task-stat-icon">📋</div>
                    <div>
                        <span>Total Tasks</span>
                        <strong>{stats.total}</strong>
                    </div>
                </article>

                <article className="task-stat-card stat-pending">
                    <div className="task-stat-icon">⏳</div>
                    <div>
                        <span>Pending</span>
                        <strong>{stats.pending}</strong>
                    </div>
                </article>

                <article className="task-stat-card stat-completed">
                    <div className="task-stat-icon">✅</div>
                    <div>
                        <span>Completed</span>
                        <strong>{stats.completed}</strong>
                    </div>
                </article>

                <article className="task-stat-card stat-high">
                    <div className="task-stat-icon">🔥</div>
                    <div>
                        <span>High Priority</span>
                        <strong>{stats.high}</strong>
                    </div>
                </article>
            </section>

            {/* Add / Edit Form */}
            {formOpen && (
                <section className="task-form-card">
                    <div className="task-form-heading">
                        <div className="task-form-icon">
                            {editingId ? "✏️" : "＋"}
                        </div>
                        <div>
                            <h2>
                                {editingId ? "Update your task" : "Create a new task"}
                            </h2>
                            <p>
                                Add the details and keep your preparation on track.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="task-form-fields">
                            <div className="task-form-group full-width">
                                <label htmlFor="task-title">Task Title *</label>
                                <input
                                    id="task-title"
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Revise Unit 1 - Data Structures"
                                    required
                                />
                            </div>

                            <div className="task-form-group full-width">
                                <label htmlFor="task-description">
                                    Description
                                </label>
                                <textarea
                                    id="task-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Add notes or details about this task..."
                                    rows="3"
                                />
                            </div>

                            <div className="task-form-group">
                                <label htmlFor="task-due-date">Due Date *</label>
                                <input
                                    id="task-due-date"
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="task-form-group">
                                <label htmlFor="task-subject">Subject</label>
                                <select
                                    id="task-subject"
                                    value={subjectId}
                                    onChange={(e) => setSubjectId(e.target.value)}
                                >
                                    <option value="">No Subject</option>
                                    {subjects.map((subject) => (
                                        <option
                                            key={subject._id}
                                            value={subject._id}
                                        >
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="task-form-group">
                                <label htmlFor="task-priority">Priority</label>
                                <select
                                    id="task-priority"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>

                            <div className="task-form-group">
                                <label htmlFor="task-status">Status</label>
                                <select
                                    id="task-status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>
                        </div>

                        {error && (
                            <p className="task-error" role="alert">
                                {error}
                            </p>
                        )}

                        <div className="task-form-actions">
                            <button
                                type="button"
                                className="task-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="task-save-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Save Changes →"
                                        : "Create Task →"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {error && !formOpen && (
                <div className="task-error-banner" role="alert">
                    ⚠ {error}
                </div>
            )}

            {/* Filters */}
            <section className="tasks-section-heading">
                <div>
                    <h2>Your study planner</h2>
                    <p>Find and manage everything on your to-do list.</p>
                </div>
            </section>

            <section className="tasks-filter-panel">
                <div className="tasks-search">
                    <span>⌕</span>
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search your tasks..."
                        aria-label="Search tasks"
                    />
                </div>

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    aria-label="Filter by status"
                >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                </select>

                <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    aria-label="Filter by priority"
                >
                    <option value="">All Priorities</option>
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                </select>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort tasks"
                >
                    <option value="newest">Latest Due Date</option>
                    <option value="oldest">Earliest Due Date</option>
                </select>
            </section>

            <div className="tasks-results">
                <span>
                    Showing <strong>{tasks.length}</strong> tasks
                </span>

                {(searchInput || filterStatus || filterPriority) && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchInput("");
                            setSearch("");
                            setFilterStatus("");
                            setFilterPriority("");
                        }}
                    >
                        Clear filters
                    </button>
                )}
            </div>

            {/* Task Cards */}
            {tasks.length === 0 ? (
                <div className="tasks-empty">
                    <div className="tasks-empty-icon">📝</div>
                    <h3>No tasks found</h3>
                    <p>
                        {searchInput || filterStatus || filterPriority
                            ? "Try changing your search or filters."
                            : "Your planner is clear! Add a task to start organizing your preparation."}
                    </p>

                    {!searchInput && !filterStatus && !filterPriority && (
                        <button
                            type="button"
                            className="empty-task-btn"
                            onClick={openAddForm}
                        >
                            + Add Your First Task
                        </button>
                    )}
                </div>
            ) : (
                <div className="tasks-grid">
                    {tasks.map((task, index) => {
                        const due = getDueDateInfo(task.dueDate);

                        return (
                            <article
                                className={`task-card priority-${(task.priority || "medium").toLowerCase()} ${task.status === "Completed" ? "task-is-completed" : ""}`}
                                key={task._id}
                                style={{
                                    animationDelay: `${index * 45}ms`,
                                }}
                            >
                                <div className="task-card-top">
                                    <span className={`task-priority-badge ${(task.priority || "medium").toLowerCase()}`}>
                                        {task.priority || "Medium"} Priority
                                    </span>

                                    <span className={`task-status-badge ${task.status === "Completed" ? "completed" : "pending"}`}>
                                        {task.status === "Completed" ? "✓ Completed" : "● Pending"}
                                    </span>
                                </div>

                                <div className="task-card-content">
                                    <h3>{task.title}</h3>

                                    <p className="task-description">
                                        {task.description ||
                                            "No description added."}
                                    </p>
                                </div>

                                <div className="task-card-details">
                                    <div className={due.overdue && task.status !== "Completed" ? "task-due overdue" : "task-due"}>
                                        <span>📅</span>
                                        <div>
                                            <small>Due date</small>
                                            <strong>
                                                {due.label}
                                                {due.overdue && task.status !== "Completed"
                                                    ? " · Overdue"
                                                    : ""}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="task-subject">
                                        <span>📚</span>
                                        <div>
                                            <small>Subject</small>
                                            <strong>
                                                {task.subjectId?.name || "No Subject"}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="task-card-actions">

    <button
        type="button"
        className={`task-complete-btn ${
            task.status === "Completed" ? "is-completed" : ""
        }`}
        onClick={() => handleToggleComplete(task)}
        disabled={updatingTaskId === task._id}
    >
        {updatingTaskId === task._id
            ? "Updating..."
            : task.status === "Completed"
                ? "↩ Mark Pending"
                : "✓ Mark Complete"}
    </button>

    <button
        type="button"
        className="task-edit-btn"
        onClick={() => handleEdit(task)}
    >
        ✏️ Edit
    </button>

    <button
        type="button"
        className="task-delete-btn"
        onClick={() => handleDelete(task._id)}
    >
        🗑 Delete
    </button>

</div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Tasks;
