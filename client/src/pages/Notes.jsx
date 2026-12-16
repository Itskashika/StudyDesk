
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Notes.css";

function Notes() {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [notes, setNotes] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [activeForm, setActiveForm] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [subjectFilter, setSubjectFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [tags, setTags] = useState("");
    const [subjectId, setSubjectId] = useState("");

    const [pdfTitle, setPdfTitle] = useState("");
    const [pdfSubjectId, setPdfSubjectId] = useState("");
    const [pdfTags, setPdfTags] = useState("");
    const [pdfFile, setPdfFile] = useState(null);

    
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // Fetch notes and subjects
    const fetchData = async () => {
        try {
            const [notesResponse, subjectsResponse] = await Promise.all([
                API.get("/notes", config),
                API.get("/subjects", config),
            ]);

            setNotes(notesResponse.data.notes || []);
            setSubjects(subjectsResponse.data.subjects || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch notes."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    // Reset written note form
    const resetForm = () => {
        setTitle("");
        setContent("");
        setTags("");
        setSubjectId("");
        setEditingId(null);
        setActiveForm(null);
    };

    // Open a blank form
    const openForm = (type) => {
        setError("");
        setActiveForm(type);
        setEditingId(null);

        if (type === "written") {
            setTitle("");
            setContent("");
            setTags("");
            setSubjectId("");
        }

        if (type === "pdf") {
            setPdfTitle("");
            setPdfSubjectId("");
            setPdfTags("");
            setPdfFile(null);
        }
    };

    // Add or update written note
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const noteData = {
            title,
            content,
            tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
            subjectId,
        };

        try {
            if (editingId) {
                await API.put(`/notes/${editingId}`, noteData, config);
            } else {
                await API.post("/notes", noteData, config);
            }

            resetForm();
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save note."
            );
        } finally {
            setSaving(false);
        }
    };

    // Upload PDF
    
const handlePdfUpload = async (e) => {
    e.preventDefault();

    // Capture the form before any await
    const form = e.currentTarget;

    setError("");

    if (!pdfFile) {
        setError("Please select a PDF file.");
        return;
    }

    if (!pdfTitle.trim() || !pdfSubjectId) {
        setError("Please enter a title and select a subject.");
        return;
    }

    const formData = new FormData();
    formData.append("file", pdfFile);
    formData.append("title", pdfTitle);
    formData.append("subjectId", pdfSubjectId);
    formData.append(
        "tags",
        JSON.stringify(
            pdfTags.split(",").map(tag => tag.trim()).filter(Boolean)
        )
    );

    try {
        setUploading(true);

        await API.post("/notes/upload", formData, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        setPdfTitle("");
        setPdfSubjectId("");
        setPdfTags("");
        setPdfFile(null);

        // Reset form while it is still mounted
        form.reset();

        setActiveForm(null);

        await fetchData();

        alert("PDF uploaded successfully!");

    } catch (err) {
        console.error("PDF upload error:", err);

        setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to upload PDF."
        );
    } finally {
        setUploading(false);
    }
};


    // Edit written note
    const handleEdit = (note) => {
        setTitle(note.title);
        setContent(note.content);
        setTags((note.tags || []).join(", "));
        setSubjectId(note.subjectId?._id || note.subjectId || "");
        setEditingId(note._id);
        setActiveForm("written");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Delete note
    const handleDelete = async (id) => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    try {
        await API.delete(`/notes/${id}`, config);
        await fetchData();
    } catch (err) {
        setError(
            err.response?.data?.message || "Unable to delete note."
        );
    }
};

    // Search, filter and sort notes
    const filteredNotes = useMemo(() => {
        let result = [...notes];

        const query = searchTerm.trim().toLowerCase();

        if (query) {
            result = result.filter((note) => {
                const subjectName = note.subjectId?.name || "";
                const searchableText = [
                    note.title,
                    note.content,
                    note.fileName,
                    subjectName,
                    ...(note.tags || []),
                ]
                    .join(" ")
                    .toLowerCase();

                return searchableText.includes(query);
            });
        }

        if (typeFilter !== "all") {
            result = result.filter((note) =>
                typeFilter === "pdf"
                    ? note.noteType === "pdf"
                    : note.noteType !== "pdf"
            );
        }

        if (subjectFilter !== "all") {
            result = result.filter((note) => {
                const id = note.subjectId?._id || note.subjectId;
                return id === subjectFilter;
            });
        }

        result.sort((a, b) => {
            if (sortBy === "title") {
                return (a.title || "").localeCompare(b.title || "");
            }

            const dateA = new Date(
                a.createdAt || a.updatedAt || 0
            ).getTime();

            const dateB = new Date(
                b.createdAt || b.updatedAt || 0
            ).getTime();

            return sortBy === "oldest"
                ? dateA - dateB
                : dateB - dateA;
        });

        return result;
    }, [notes, searchTerm, typeFilter, subjectFilter, sortBy]);

    const writtenCount = notes.filter(
        (note) => note.noteType !== "pdf"
    ).length;

    const pdfCount = notes.filter(
        (note) => note.noteType === "pdf"
    ).length;

    if (loading) {
        return (
            <div className="notes-loading">
                <div className="notes-spinner"></div>
                <p>Getting your notes ready...</p>
            </div>
        );
    }

    return (
        <div className="notes-page">

            {/* Header */}
            <div className="notes-header">
                <div>
                    <span className="notes-eyebrow">YOUR KNOWLEDGE HUB</span>
                    <h1>My Notes <span>✦</span></h1>
                    <p>All your study material, organized in one place.</p>
                </div>

                <div className="notes-total">
                    <span>{notes.length}</span>
                    <small>Total Notes</small>
                </div>
            </div>

            {/* Statistics */}
            <div className="notes-overview">
                <div className="notes-overview-card">
                    <span className="overview-icon purple">✍️</span>
                    <div>
                        <strong>{writtenCount}</strong>
                        <small>Written Notes</small>
                    </div>
                </div>

                <div className="notes-overview-card">
                    <span className="overview-icon blue">📄</span>
                    <div>
                        <strong>{pdfCount}</strong>
                        <small>PDF Documents</small>
                    </div>
                </div>

                <div className="notes-overview-card">
                    <span className="overview-icon mint">📚</span>
                    <div>
                        <strong>{subjects.length}</strong>
                        <small>Subjects</small>
                    </div>
                </div>
            </div>

            {error && (
                <div className="notes-error" role="alert">
                    <span>⚠</span>
                    {error}
                </div>
            )}

            {/* Action Buttons */}
            <div className="notes-toolbar">
                <div>
                    <h2>Your study library</h2>
                    <p>Find and manage all your learning material.</p>
                </div>

                <div className="notes-add-actions">
                    <button
                        type="button"
                        className="write-note-btn"
                        onClick={() =>
                            openForm(activeForm === "written" ? null : "written")
                        }
                    >
                        + Write Note
                    </button>

                    <button
                        type="button"
                        className="upload-note-btn"
                        onClick={() =>
                            openForm(activeForm === "pdf" ? null : "pdf")
                        }
                    >
                        ↑ Upload PDF
                    </button>
                </div>
            </div>

            {/* Written Note Form - Hidden until clicked */}
            {activeForm === "written" && (
                <section className="notes-form-card">
                    <div className="notes-form-heading">
                        <div className="notes-form-icon">✍️</div>
                        <div>
                            <h2>
                                {editingId ? "Edit written note" : "Create a written note"}
                            </h2>
                            <p>Add your concepts, ideas, and revision points.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="notes-form-grid">
                            <div className="notes-field">
                                <label htmlFor="note-title">Note Title *</label>
                                <input
                                    id="note-title"
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Enter note title"
                                    required
                                />
                            </div>

                            <div className="notes-field">
                                <label htmlFor="note-subject">Subject *</label>
                                <select
                                    id="note-subject"
                                    value={subjectId}
                                    onChange={(e) => setSubjectId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject._id} value={subject._id}>
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="notes-field full-width">
                                <label htmlFor="note-content">Note Content *</label>
                                <textarea
                                    id="note-content"
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Start writing your study notes here..."
                                    rows="6"
                                    required
                                />
                            </div>

                            <div className="notes-field full-width">
                                <label htmlFor="note-tags">Tags</label>
                                <input
                                    id="note-tags"
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    placeholder="Important, Exam, Revision"
                                />
                            </div>
                        </div>

                        <div className="notes-form-actions">
                            <button
                                type="button"
                                className="notes-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="notes-primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Save Changes →"
                                        : "Save Written Note"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* PDF Upload Form - Hidden until clicked */}
            {activeForm === "pdf" && (
                <section className="pdf-upload-card">
                    <div className="pdf-upload-heading">
                        <div className="pdf-upload-icon">📄</div>
                        <div>
                            <h2>Upload Study PDF</h2>
                            <p>Add your PDF notes to your study library.</p>
                        </div>
                    </div>

                    <form onSubmit={handlePdfUpload}>
                        <div className="notes-form-grid">
                            <div className="notes-field">
                                <label htmlFor="pdf-title">PDF Title *</label>
                                <input
                                    id="pdf-title"
                                    type="text"
                                    value={pdfTitle}
                                    onChange={(e) => setPdfTitle(e.target.value)}
                                    placeholder="Enter PDF title"
                                    required
                                />
                            </div>

                            <div className="notes-field">
                                <label htmlFor="pdf-subject">Subject *</label>
                                <select
                                    id="pdf-subject"
                                    value={pdfSubjectId}
                                    onChange={(e) => setPdfSubjectId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject._id} value={subject._id}>
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="notes-field full-width">
                                <label htmlFor="pdf-file">Choose PDF File *</label>
                                <input
                                    id="pdf-file"
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) =>
                                        setPdfFile(e.target.files[0] || null)
                                    }
                                    required
                                />
                                {pdfFile && (
                                    <span className="selected-file">
                                        Selected: {pdfFile.name}
                                    </span>
                                )}
                            </div>

                            <div className="notes-field full-width">
                                <label htmlFor="pdf-tags">Tags</label>
                                <input
                                    id="pdf-tags"
                                    type="text"
                                    value={pdfTags}
                                    onChange={(e) => setPdfTags(e.target.value)}
                                    placeholder="ADA, Algorithms, Unit 1"
                                />
                            </div>
                        </div>

                        <div className="notes-form-actions">
                            <button
                                type="button"
                                className="notes-cancel-btn"
                                onClick={() => setActiveForm(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="pdf-upload-btn"
                                disabled={uploading}
                            >
                                {uploading ? "Uploading..." : "Upload PDF"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* Search and Filters */}
            <section className="notes-filter-panel">
                <div className="notes-search-box">
                    <span>⌕</span>
                    <input
                        type="search"
                        placeholder="Search notes, content, tags..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search notes"
                    />
                </div>

                <div className="notes-filter-controls">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        aria-label="Filter by note type"
                    >
                        <option value="all">All Types</option>
                        <option value="written">Written Notes</option>
                        <option value="pdf">PDF Documents</option>
                    </select>

                    <select
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                        aria-label="Filter by subject"
                    >
                        <option value="all">All Subjects</option>
                        {subjects.map((subject) => (
                            <option key={subject._id} value={subject._id}>
                                {subject.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort notes"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="title">Title A–Z</option>
                    </select>
                </div>
            </section>

            {/* Notes Count */}
            <div className="notes-results-heading">
                <span>
                    Showing <strong>{filteredNotes.length}</strong> of{" "}
                    <strong>{notes.length}</strong> notes
                </span>

                {(searchTerm || typeFilter !== "all" || subjectFilter !== "all") && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchTerm("");
                            setTypeFilter("all");
                            setSubjectFilter("all");
                        }}
                    >
                        Clear filters
                    </button>
                )}
            </div>

            {/* Notes Library */}
            {filteredNotes.length === 0 ? (
                <div className="notes-empty">
                    <span>{notes.length === 0 ? "📚" : "🔎"}</span>
                    <h3>
                        {notes.length === 0
                            ? "Your study library is empty"
                            : "No matching notes found"}
                    </h3>
                    <p>
                        {notes.length === 0
                            ? "Create a written note or upload a PDF to get started."
                            : "Try changing your search or filters."}
                    </p>
                </div>
            ) : (
                <div className="written-notes-grid">
                    {filteredNotes.map((note, index) => {
                        const isPdf = note.noteType === "pdf";

                        return (
                            <article
                                className={`written-note-card ${isPdf ? "library-pdf-card" : ""}`}
                                key={note._id}
                                style={{ animationDelay: `${index * 45}ms` }}
                            >
                                <div className="written-note-top">
                                    <span className="written-note-icon">
                                        {isPdf ? "📄" : "📝"}
                                    </span>
                                    <span className="note-type-label">
                                        {isPdf ? "PDF DOCUMENT" : "WRITTEN NOTE"}
                                    </span>
                                </div>

                                <h3>{note.title}</h3>

                                <span className="note-subject-label">
                                    📚 {note.subjectId?.name || "Subject"}
                                </span>

                                {isPdf ? (
                                    <p className="written-note-content">
                                        {note.fileName || "PDF study document"}
                                    </p>
                                ) : (
                                    <p className="written-note-content">
                                        {note.content}
                                    </p>
                                )}

                                <div className="note-tags">
                                    {(note.tags || []).length > 0 ? (
                                        note.tags.map((tag, index) => (
                                            <span key={`${tag}-${index}`}>{tag}</span>
                                        ))
                                    ) : (
                                        <span>No tags</span>
                                    )}
                                </div>

                                <div className="written-note-actions">
                                    {isPdf ? (
                                       <button
    type="button"
    className="open-library-pdf-btn"
    onClick={() => navigate(`/notes/pdf/${note._id}`)}
>
    Open PDF <span>↗</span>
</button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(note)}
                                        >
                                            ✏️ Edit
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="note-delete-btn"
                                        onClick={() => handleDelete(note._id)}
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

export default Notes;
