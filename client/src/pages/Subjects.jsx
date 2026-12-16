
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import SyllabusImporter from "../components/subjects/SyllabusImporter";
import "./Subjects.css";
function Subjects() {
    const { token } = useAuth();

    const [subjects, setSubjects] = useState([]);
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("newest");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [expandedSubjectId, setExpandedSubjectId] = useState(null);
const [syllabusUnits, setSyllabusUnits] = useState([]);
const [syllabusLoading, setSyllabusLoading] = useState(false);
const [syllabusDeleting, setSyllabusDeleting] = useState(false);
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const fetchSubjects = async () => {
        try {
            const response = await API.get("/subjects", config);
            setSubjects(response.data.subjects || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch subjects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, [token]);

    const clearForm = () => {
        setName("");
        setCode("");
        setDescription("");
        setEditingId(null);
        setFormOpen(false);
    };

    const openAddForm = () => {
        setName("");
        setCode("");
        setDescription("");
        setEditingId(null);
        setError("");
        setFormOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const subjectData = {
            name: name.trim(),
            code: code.trim(),
            description: description.trim(),
        };

        try {
            if (editingId) {
                await API.put(
                    `/subjects/${editingId}`,
                    subjectData,
                    config
                );
            } else {
                await API.post("/subjects", subjectData, config);
            }

            clearForm();
            await fetchSubjects();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save subject."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (subject) => {
        setName(subject.name || "");
        setCode(subject.code || "");
        setDescription(subject.description || "");
        setEditingId(subject._id);
        setFormOpen(true);
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this subject?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/subjects/${id}`, config);
            await fetchSubjects();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete subject."
            );
        }
    };
    const handleViewSyllabus = async (subjectId) => {
    // Close syllabus if the same subject is clicked again
    if (expandedSubjectId === subjectId) {
        setExpandedSubjectId(null);
        setSyllabusUnits([]);
        return;
    }

    setExpandedSubjectId(subjectId);
    setSyllabusLoading(true);
    setSyllabusUnits([]);
    setError("");

    try {
        const response = await API.get(
            `/units?subjectId=${subjectId}`,
            config
        );

        setSyllabusUnits(response.data.units || []);
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to fetch syllabus."
        );
    } finally {
        setSyllabusLoading(false);
    }
};
const handleDeleteSyllabus = async (subject) => {
    const confirmed = window.confirm(
        `Are you sure you want to delete the syllabus of ${subject.name}? This will delete all its units and topics, but your subject and notes will remain safe.`
    );

    if (!confirmed) return;

    setSyllabusDeleting(true);
    setError("");

    try {
        await API.delete(
            `/units/syllabus/${subject._id}`,
            config
        );

        setExpandedSubjectId(null);
        setSyllabusUnits([]);

        alert("Syllabus deleted successfully!");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to delete syllabus."
        );
    } finally {
        setSyllabusDeleting(false);
    }
};
    const filteredSubjects = useMemo(() => {
        let result = [...subjects];

        const query = searchTerm.trim().toLowerCase();

        if (query) {
            result = result.filter((subject) =>
                [
                    subject.name,
                    subject.code,
                    subject.description,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(query)
            );
        }

        result.sort((a, b) => {
            if (sortBy === "az") {
                return (a.name || "").localeCompare(b.name || "");
            }

            if (sortBy === "za") {
                return (b.name || "").localeCompare(a.name || "");
            }

            const dateA = new Date(
                a.createdAt || a.updatedAt || 0
            ).getTime();

            const dateB = new Date(
                b.createdAt || b.updatedAt || 0
            ).getTime();

            return dateB - dateA;
        });

        return result;
    }, [subjects, searchTerm, sortBy]);

    const colors = ["violet", "blue", "mint", "coral", "orange", "pink"];
    const icons = ["📚", "🧠", "💡", "📖", "🎯", "✨"];

    if (loading) {
        return (
            <div className="subjects-loading">
                <div className="subjects-spinner"></div>
                <p>Getting your subjects ready...</p>
            </div>
        );
    }

    return (
        <div className="subjects-page">

            {/* Header */}
            <header className="subjects-header">
                <div>
                    <span className="page-eyebrow">
                        YOUR LEARNING SPACE
                    </span>
                    <h1>My Subjects <span>✦</span></h1>
                    <p>
                        Your subjects, your goals, your learning journey.
                    </p>
                </div>

                <div className="subject-count">
                    <span>{subjects.length}</span>
                    <small>
                        {subjects.length === 1 ? "Subject" : "Subjects"}
                    </small>
                </div>
            </header>

           {/* Highlight banner */}
<section className="subjects-hero">
    <div className="subjects-hero-content">
        <span className="hero-label">YOUR ACADEMIC WORKSPACE</span>
        <h2>Make every subject count.</h2>
        <p>
            Keep your study material organized and make
            preparation easier, one subject at a time.
        </p>
    </div>
    <div className="subjects-hero-art">✦</div>
</section>

{/* Syllabus Importer */}
<SyllabusImporter
    subjects={subjects}
    token={token}
/>

{/* Collection heading and Add button */}
<section className="subjects-toolbar">
    <div>
        <h2>Study collection</h2>
        <p>Manage and explore your subjects.</p>
    </div>

    <button
        type="button"
        className="add-subject-trigger"
        onClick={() =>
            formOpen && !editingId
                ? clearForm()
                : openAddForm()
        }
    >
        {formOpen && !editingId ? "✕ Close Form" : "+ Add Subject"}
    </button>
</section>

            {/* Add / Edit Form */}
            {formOpen && (
                <section className="subject-form-card">
                    <div className="form-heading">
                        <div className="form-icon">
                            {editingId ? "✏️" : "＋"}
                        </div>

                        <div>
                            <h2>
                                {editingId
                                    ? "Edit your subject"
                                    : "Create a new subject"}
                            </h2>
                            <p>
                                {editingId
                                    ? "Update the details of your subject."
                                    : "Add the details to create your study space."}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-fields">
                            <div className="form-group">
                                <label htmlFor="subject-name">
                                    Subject Name *
                                </label>
                                <input
                                    id="subject-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Design and Analysis of Algorithms"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="subject-code">
                                    Subject Code
                                </label>
                                <input
                                    id="subject-code"
                                    type="text"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    placeholder="e.g. MCA-301"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="subject-description">
                                    Description
                                </label>
                                <textarea
                                    id="subject-description"
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="What will you be learning in this subject?"
                                    rows="3"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="subject-error" role="alert">
                                {error}
                            </p>
                        )}

                        <div className="form-actions">
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={clearForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-subject-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Save Changes →"
                                        : "Create Subject →"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {error && !formOpen && (
                <div className="subject-error-banner" role="alert">
                    ⚠ {error}
                </div>
            )}

            {/* Search and sorting */}
            <section className="subjects-filter-panel">
                <div className="subjects-search">
                    <span>⌕</span>
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by subject name, code or description..."
                        aria-label="Search subjects"
                    />
                </div>

                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort subjects"
                >
                    <option value="newest">Recently Added</option>
                    <option value="az">Name: A–Z</option>
                    <option value="za">Name: Z–A</option>
                </select>
            </section>

            {/* Results */}
            <div className="subjects-results">
                <span>
                    Showing <strong>{filteredSubjects.length}</strong> of{" "}
                    <strong>{subjects.length}</strong> subjects
                </span>

                {searchTerm && (
                    <button
                        type="button"
                        onClick={() => setSearchTerm("")}
                    >
                        Clear search
                    </button>
                )}
            </div>

            {/* Subject cards */}
            {filteredSubjects.length === 0 ? (
                <div className="subjects-empty">
                    <div className="empty-illustration">
                        {subjects.length === 0 ? "📚" : "🔎"}
                    </div>

                    <h3>
                        {subjects.length === 0
                            ? "Your study space is waiting!"
                            : "No subjects found"}
                    </h3>

                    <p>
                        {subjects.length === 0
                            ? "Add your first subject to start organizing your notes and preparation."
                            : "Try another search term to find your subject."}
                    </p>

                    {subjects.length === 0 && (
                        <button
                            type="button"
                            className="empty-add-btn"
                            onClick={openAddForm}
                        >
                            + Create Your First Subject
                        </button>
                    )}
                </div>
            ) : (
                <div className="subjects-grid">
                    {filteredSubjects.map((subject, index) => {
                        const color = colors[index % colors.length];
                        const icon = icons[index % icons.length];

                        return (
                            <article
                                className={`subject-card ${color}`}
                                key={subject._id}
                                style={{
                                    animationDelay: `${index * 55}ms`,
                                }}
                            >
                                <div className="subject-card-top">
                                    <div className="subject-icon">
                                        {icon}
                                    </div>
                                    <span className="subject-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>

                                <div className="subject-card-content">
                                    <span className="subject-code">
                                        {subject.code || "YOUR SUBJECT"}
                                    </span>

                                    <h3>{subject.name}</h3>

                                    <p>
                                        {subject.description ||
                                            "No description added yet."}
                                    </p>
                                </div>

                                <div className="subject-card-actions">

    <button
        type="button"
        className="edit-subject-btn"
        onClick={() => handleEdit(subject)}
    >
        ✏️ Edit
    </button>

    <button
        type="button"
        className="view-syllabus-btn"
        onClick={() => handleViewSyllabus(subject._id)}
    >
        📖 {expandedSubjectId === subject._id
            ? "Hide Syllabus"
            : "View Syllabus"}
    </button>

    <button
        type="button"
        className="delete-syllabus-btn"
        disabled={syllabusDeleting}
        onClick={() => handleDeleteSyllabus(subject)}
    >
        🗑 Delete Syllabus
    </button>

    <button
        type="button"
        className="delete-subject-btn"
        onClick={() => handleDelete(subject._id)}
    >
        Delete Subject
    </button>

</div>
{expandedSubjectId === subject._id && (
    <div className="subject-syllabus-panel">

        <div className="syllabus-panel-heading">
            <div>
                <span>YOUR STUDY ROADMAP</span>
                <h4>{subject.name} Syllabus</h4>
            </div>

            <span className="syllabus-unit-count">
                {syllabusUnits.length} Units
            </span>
        </div>

        {syllabusLoading ? (
            <p className="syllabus-message">
                Loading your syllabus...
            </p>
        ) : syllabusUnits.length === 0 ? (
            <div className="syllabus-message">
                <p>No syllabus has been saved for this subject yet.</p>
            </div>
        ) : (
            <div className="saved-syllabus-units">

                {syllabusUnits.map((unit) => (
                    <div
                        className="saved-syllabus-unit"
                        key={unit._id}
                    >
                        <div className="saved-unit-heading">
                            <span>UNIT {unit.unitNumber}</span>
                            <h5>{unit.name}</h5>
                        </div>

                        {unit.topics?.length > 0 ? (
                            <ul className="saved-syllabus-topics">
                                {unit.topics.map((topic) => (
                                    <li key={topic._id}>
                                        <span>{topic.name}</span>

                                        <small className={`topic-status ${topic.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                                            {topic.status || "Not Started"}
                                        </small>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="no-topics-message">
                                No topics added to this unit.
                            </p>
                        )}
                    </div>
                ))}

            </div>
        )}

    </div>
)}
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Subjects;
