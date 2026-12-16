
import { useState } from "react";
import API from "../../services/api";
import "./QuestionPaperImporter.css";

function QuestionPaperImporter({ subjects, token, onSaved }) {
    const [isOpen, setIsOpen] = useState(false);

    const [subjectId, setSubjectId] = useState("");
    const [title, setTitle] = useState("");
    const [year, setYear] = useState("");
    const [questionText, setQuestionText] = useState("");

    const [units, setUnits] = useState([]);
    const [previewQuestions, setPreviewQuestions] = useState([]);

    const [parsing, setParsing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // Fetch units whenever a subject is selected
    const handleSubjectChange = async (value) => {
        setSubjectId(value);
        setUnits([]);
        setPreviewQuestions([]);
        setError("");

        if (!value) return;

        try {
            const response = await API.get(
                `/units?subjectId=${value}`,
                config
            );

            setUnits(response.data.units || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch subject units."
            );
        }
    };

    // Extract questions
    const handlePreview = async () => {
        if (!subjectId) {
            setError("Please select a subject.");
            return;
        }

        if (!title.trim()) {
            setError("Please enter a question paper title.");
            return;
        }

        if (!questionText.trim()) {
            setError("Please paste your question paper text.");
            return;
        }

        setError("");
        setSuccess("");
        setParsing(true);

        try {
            const response = await API.post(
                "/question-papers/preview",
                { questionText },
                config
            );

            setPreviewQuestions(response.data.questions || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to extract questions."
            );
        } finally {
            setParsing(false);
        }
    };

    // Update question text
    const updateQuestion = (index, field, value) => {
        setPreviewQuestions(prev =>
            prev.map((question, i) =>
                i === index
                    ? { ...question, [field]: value }
                    : question
            )
        );
    };

    // Save paper
    const handleSave = async () => {
        if (previewQuestions.length === 0) {
            setError("Please generate a question preview first.");
            return;
        }

        if (previewQuestions.some(q => !q.questionText.trim())) {
            setError("Question text cannot be empty.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            await API.post(
                "/question-papers/save",
                {
                    title: title.trim(),
                    subjectId,
                    year: year ? Number(year) : null,
                    questions: previewQuestions.map(question => ({
                        questionNumber: question.questionNumber,
                        questionText: question.questionText.trim(),
                        unitId: question.unitId || null,
                        marks: question.marks === "" || question.marks === null
                            ? null
                            : Number(question.marks),
                    })),
                },
                config
            );

            setSuccess("Question paper saved successfully!");

            setTitle("");
            setYear("");
            setSubjectId("");
            setQuestionText("");
            setPreviewQuestions([]);
            setUnits([]);
            setIsOpen(false);

            if (onSaved) onSaved();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save question paper."
            );
        } finally {
            setSaving(false);
        }
    };

    const closeImporter = () => {
        setIsOpen(false);
        setError("");
        setTitle("");
        setYear("");
        setSubjectId("");
        setQuestionText("");
        setPreviewQuestions([]);
        setUnits([]);
    };

    return (
        <section className="qp-importer">

            {/* Import Banner */}
            <div className="qp-importer-banner">
                <div className="qp-importer-info">
                    <span className="qp-eyebrow">
                        BUILD YOUR QUESTION BANK
                    </span>

                    <h2>Bring your past papers into StudyDesk.</h2>

                    <p>
                        Paste an examination paper, extract its questions
                        and organise them unit-wise for better preparation.
                    </p>
                </div>

                <button
                    type="button"
                    className="qp-import-open-btn"
                    onClick={() => {
                        setIsOpen(!isOpen);
                        setError("");
                    }}
                >
                    {isOpen ? "✕ Close Importer" : "＋ Import Question Paper"}
                </button>
            </div>

            {success && (
                <div className="qp-import-success">
                    ✓ {success}
                </div>
            )}

            {/* Import Form */}
            {isOpen && (
                <div className="qp-import-panel">

                    <div className="qp-import-heading">
                        <div>
                            <h3>Import question paper</h3>
                            <p>
                                Add paper details and paste your questions.
                            </p>
                        </div>

                        <span>STEP 01</span>
                    </div>

                    <div className="qp-import-grid">

                        <div className="qp-import-field">
                            <label>Select Subject *</label>

                            <select
                                value={subjectId}
                                onChange={(e) =>
                                    handleSubjectChange(e.target.value)
                                }
                            >
                                <option value="">Choose subject</option>

                                {subjects.map(subject => (
                                    <option
                                        key={subject._id}
                                        value={subject._id}
                                    >
                                        {subject.name}
                                        {subject.code
                                            ? ` (${subject.code})`
                                            : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="qp-import-field">
                            <label>Paper Title *</label>

                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. ADA 2025 End Semester"
                            />
                        </div>

                        <div className="qp-import-field">
                            <label>Examination Year</label>

                            <input
                                type="number"
                                min="1900"
                                max="2100"
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                placeholder="e.g. 2025"
                            />
                        </div>
                    </div>

                    {subjectId && (
                        <div className="qp-units-info">
                            {units.length > 0
                                ? `✓ ${units.length} syllabus units loaded for this subject.`
                                : "No syllabus units found for this subject. You can still import questions."}
                        </div>
                    )}

                    <div className="qp-import-field">
                        <label>Paste Question Paper *</label>

                        <textarea
                            rows={10}
                            value={questionText}
                            onChange={(e) =>
                                setQuestionText(e.target.value)
                            }
                            placeholder={`Q1. Explain the characteristics of an algorithm. [5 marks]

Q2. What is time and space complexity? [5 marks]

Q3. Explain Big O, Omega and Theta notation. [10 marks]

Q4. Explain the working of Merge Sort. [10 marks]

Q5. What is binary search? [5 marks]`}
                        />

                        <small>
                            Use numbered formats like Q1., Q2., Q.1 or 1., 2.
                        </small>
                    </div>

                    {error && (
                        <div className="qp-import-error">
                            ⚠ {error}
                        </div>
                    )}

                    <div className="qp-import-actions">
                        <button
                            type="button"
                            className="qp-import-cancel"
                            onClick={closeImporter}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="qp-import-preview-btn"
                            onClick={handlePreview}
                            disabled={parsing}
                        >
                            {parsing
                                ? "Extracting..."
                                : "Extract Questions →"}
                        </button>
                    </div>

                    {/* Question Preview */}
                    {previewQuestions.length > 0 && (
                        <div className="qp-preview-section">

                            <div className="qp-preview-heading">
                                <div>
                                    <span className="qp-eyebrow">
                                        STEP 02
                                    </span>

                                    <h3>Review extracted questions</h3>

                                    <p>
                                        Edit questions, assign units and add marks.
                                    </p>
                                </div>

                                <span className="qp-preview-count">
                                    {previewQuestions.length} Questions
                                </span>
                            </div>

                            {previewQuestions.map((question, index) => (
                                <article
                                    className="qp-question-card"
                                    key={index}
                                >
                                    <div className="qp-question-top">
                                        <span>
                                            QUESTION {question.questionNumber || index + 1}
                                        </span>

                                        <span>
                                            #{index + 1}
                                        </span>
                                    </div>

                                    <textarea
                                        value={question.questionText}
                                        onChange={(e) =>
                                            updateQuestion(
                                                index,
                                                "questionText",
                                                e.target.value
                                            )
                                        }
                                        rows={3}
                                        placeholder="Enter question text"
                                    />

                                    <div className="qp-question-fields">

                                        <div>
                                            <label>Assign Unit</label>

                                            <select
                                                value={question.unitId || ""}
                                                onChange={(e) =>
                                                    updateQuestion(
                                                        index,
                                                        "unitId",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select unit
                                                </option>

                                                {units.map(unit => (
                                                    <option
                                                        key={unit._id}
                                                        value={unit._id}
                                                    >
                                                        Unit {unit.unitNumber} - {unit.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label>Marks</label>

                                            <input
                                                type="number"
                                                min="0"
                                                value={question.marks ?? ""}
                                                onChange={(e) =>
                                                    updateQuestion(
                                                        index,
                                                        "marks",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g. 5"
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}

                            <div className="qp-preview-save">
                                <div>
                                    <strong>
                                        Ready to save your paper?
                                    </strong>

                                    <p>
                                        Review the unit assignments before saving.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Question Paper ✓"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default QuestionPaperImporter;
