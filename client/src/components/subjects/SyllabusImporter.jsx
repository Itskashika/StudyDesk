
import { useState } from "react";
import API from "../../services/api";
import "./SyllabusImporter.css";

function SyllabusImporter({ subjects, token }) {
    const [isOpen, setIsOpen] = useState(false);
    const [subjectId, setSubjectId] = useState("");
    const [syllabusText, setSyllabusText] = useState("");
    const [previewUnits, setPreviewUnits] = useState([]);

    const [draggedTopic, setDraggedTopic] = useState(null);
    const [dragOverTopic, setDragOverTopic] = useState(null);

    const [parsing, setParsing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const handlePreview = async () => {
        if (!subjectId) {
            setError("Please select a subject first.");
            return;
        }

        if (!syllabusText.trim()) {
            setError("Please paste your syllabus text.");
            return;
        }

        setError("");
        setSuccess("");
        setParsing(true);

        try {
            const response = await API.post(
                "/units/preview-syllabus",
                { syllabusText },
                config
            );

            setPreviewUnits(response.data.units || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate syllabus preview."
            );
        } finally {
            setParsing(false);
        }
    };

    const handleSave = async () => {
        if (!subjectId || previewUnits.length === 0) {
            setError("Please generate a syllabus preview first.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            await API.post(
                "/units/save-syllabus",
                {
                    subjectId,
                    units: previewUnits,
                },
                config
            );

            setSuccess("Your syllabus has been saved successfully!");

            setSyllabusText("");
            setPreviewUnits([]);
            setSubjectId("");
            setIsOpen(false);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your syllabus."
            );
        } finally {
            setSaving(false);
        }
    };

    const updateUnitName = (unitIndex, value) => {
        setPreviewUnits(prev =>
            prev.map((unit, index) =>
                index === unitIndex
                    ? { ...unit, name: value }
                    : unit
            )
        );
    };

    const updateTopicName = (unitIndex, topicIndex, value) => {
        setPreviewUnits(prev =>
            prev.map((unit, index) =>
                index === unitIndex
                    ? {
                        ...unit,
                        topics: unit.topics.map((topic, tIndex) =>
                            tIndex === topicIndex
                                ? { ...topic, name: value }
                                : topic
                        ),
                    }
                    : unit
            )
        );
    };

    const addTopic = (unitIndex) => {
        setPreviewUnits(prev =>
            prev.map((unit, index) =>
                index === unitIndex
                    ? {
                        ...unit,
                        topics: [...unit.topics, { name: "" }],
                    }
                    : unit
            )
        );
    };

    const removeTopic = (unitIndex, topicIndex) => {
        setPreviewUnits(prev =>
            prev.map((unit, index) =>
                index === unitIndex
                    ? {
                        ...unit,
                        topics: unit.topics.filter(
                            (_, tIndex) => tIndex !== topicIndex
                        ),
                    }
                    : unit
            )
        );
    };

    // Start dragging a topic
    const handleDragStart = (e, unitIndex, topicIndex) => {
        setDraggedTopic({ unitIndex, topicIndex });

        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData(
            "text/plain",
            `${unitIndex}-${topicIndex}`
        );
    };

    // Highlight the topic where the dragged topic will be dropped
    const handleDragOver = (e, unitIndex, topicIndex) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";

        setDragOverTopic({ unitIndex, topicIndex });
    };

    // Reorder topics after dropping
    const handleDrop = (e, targetUnitIndex, targetTopicIndex) => {
        e.preventDefault();

        if (!draggedTopic) return;

        const { unitIndex, topicIndex } = draggedTopic;

        // Only allow rearranging topics within the same unit
        if (
            unitIndex !== targetUnitIndex ||
            topicIndex === targetTopicIndex
        ) {
            setDraggedTopic(null);
            setDragOverTopic(null);
            return;
        }

        setPreviewUnits(prev => {
            const updatedUnits = [...prev];
            const updatedTopics = [
                ...updatedUnits[unitIndex].topics
            ];

            const [movedTopic] = updatedTopics.splice(
                topicIndex,
                1
            );

            const insertIndex =
                topicIndex < targetTopicIndex
                    ? targetTopicIndex - 1
                    : targetTopicIndex;

            updatedTopics.splice(insertIndex, 0, movedTopic);

            updatedUnits[unitIndex] = {
                ...updatedUnits[unitIndex],
                topics: updatedTopics,
            };

            return updatedUnits;
        });

        setDraggedTopic(null);
        setDragOverTopic(null);
    };

    // Clear drag state
    const handleDragEnd = () => {
        setDraggedTopic(null);
        setDragOverTopic(null);
    };

    const addUnit = () => {
        const nextNumber = previewUnits.length
            ? Math.max(...previewUnits.map(unit => unit.unitNumber)) + 1
            : 1;

        setPreviewUnits(prev => [
            ...prev,
            {
                unitNumber: nextNumber,
                name: `Unit ${nextNumber}`,
                topics: [],
            },
        ]);
    };

    const removeUnit = (unitIndex) => {
        setPreviewUnits(prev =>
            prev.filter((_, index) => index !== unitIndex)
        );
    };

    const closeImporter = () => {
        setIsOpen(false);
        setError("");
        setPreviewUnits([]);
        setSyllabusText("");
        setSubjectId("");
    };

    return (
        <section className="syllabus-importer">
            <div className="syllabus-importer-banner">
                <div className="syllabus-importer-info">
                    <span className="syllabus-eyebrow">
                        EXAM PREPARATION
                    </span>

                    <h2>Bring your syllabus into StudyDesk.</h2>

                    <p>
                        Paste your syllabus and turn it into editable
                        units and topics for organized preparation.
                    </p>
                </div>

                <button
                    type="button"
                    className="syllabus-open-btn"
                    onClick={() => {
                        setIsOpen(!isOpen);
                        setError("");
                    }}
                >
                    {isOpen ? "✕ Close Importer" : "＋ Import Syllabus"}
                </button>
            </div>

            {success && (
                <div className="syllabus-success">
                    ✓ {success}
                </div>
            )}

            {isOpen && (
                <div className="syllabus-panel">
                    <div className="syllabus-panel-heading">
                        <div>
                            <h3>Import your syllabus</h3>
                            <p>
                                Select a subject and paste its syllabus
                                below.
                            </p>
                        </div>

                        <span className="syllabus-step-label">
                            STEP 01
                        </span>
                    </div>

                    <div className="syllabus-field">
                        <label htmlFor="syllabus-subject">
                            Select Subject *
                        </label>

                        <select
                            id="syllabus-subject"
                            value={subjectId}
                            onChange={(e) => setSubjectId(e.target.value)}
                        >
                            <option value="">Choose a subject</option>

                            {subjects.map(subject => (
                                <option
                                    key={subject._id}
                                    value={subject._id}
                                >
                                    {subject.name}
                                    {subject.code ? ` (${subject.code})` : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="syllabus-field">
                        <label htmlFor="syllabus-text">
                            Paste Syllabus *
                        </label>

                        <textarea
                            id="syllabus-text"
                            value={syllabusText}
                            onChange={(e) => setSyllabusText(e.target.value)}
                            placeholder={`Unit 1 Introduction and Complexity Analysis 9 hours
Introduction: Characteristics of the algorithm; Time and Space Complexity
Asymptotic Notation: Big O, Omega and Theta notation

Unit 2 Divide & Conquer and Sorting Techniques 9 hours
Divide & Conquer: General Method
Analysis of Merge Sort and Quick Sort`}
                            rows={9}
                        />

                        <small>
                            Include headings such as Unit 1, Unit 2, etc.
                        </small>
                    </div>

                    {error && (
                        <div className="syllabus-error" role="alert">
                            ⚠ {error}
                        </div>
                    )}

                    <div className="syllabus-form-actions">
                        <button
                            type="button"
                            className="syllabus-cancel-btn"
                            onClick={closeImporter}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="syllabus-generate-btn"
                            onClick={handlePreview}
                            disabled={parsing}
                        >
                            {parsing
                                ? "Generating..."
                                : "Generate Preview →"}
                        </button>
                    </div>

                    {previewUnits.length > 0 && (
                        <div className="syllabus-preview">
                            <div className="syllabus-preview-heading">
                                <div>
                                    <span className="syllabus-eyebrow">
                                        STEP 02
                                    </span>

                                    <h3>Review your syllabus</h3>

                                    <p>
                                        Edit unit names and topics before
                                        saving them.
                                    </p>
                                </div>

                                <span className="syllabus-unit-count">
                                    {previewUnits.length} Units
                                </span>
                            </div>

                            {previewUnits.map((unit, unitIndex) => (
                                <article
                                    className="syllabus-unit-card"
                                    key={`${unit.unitNumber}-${unitIndex}`}
                                >
                                    <div className="syllabus-unit-heading">
                                        <span>
                                            UNIT {unit.unitNumber}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => removeUnit(unitIndex)}
                                        >
                                            Remove unit
                                        </button>
                                    </div>

                                    <input
                                        className="syllabus-unit-name"
                                        value={unit.name}
                                        onChange={(e) =>
                                            updateUnitName(
                                                unitIndex,
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter unit name"
                                    />

                                    <div className="syllabus-topic-heading">
                                        <strong>Topics</strong>

                                        <span>
                                            {unit.topics.length} topics
                                        </span>
                                    </div>

                                    <div className="syllabus-topic-list">
                                        {unit.topics.map((topic, topicIndex) => (
                                            <div
                                                className={`syllabus-topic-row ${
                                                    draggedTopic?.unitIndex === unitIndex &&
                                                    draggedTopic?.topicIndex === topicIndex
                                                        ? "topic-dragging"
                                                        : ""
                                                } ${
                                                    dragOverTopic?.unitIndex === unitIndex &&
                                                    dragOverTopic?.topicIndex === topicIndex
                                                        ? "topic-drag-over"
                                                        : ""
                                                }`}
                                                key={topicIndex}
                                                onDragOver={(e) =>
                                                    handleDragOver(
                                                        e,
                                                        unitIndex,
                                                        topicIndex
                                                    )
                                                }
                                                onDrop={(e) =>
                                                    handleDrop(
                                                        e,
                                                        unitIndex,
                                                        topicIndex
                                                    )
                                                }
                                            >
                                                <span
                                                    className="topic-drag-handle"
                                                    draggable="true"
                                                    onDragStart={(e) =>
                                                        handleDragStart(
                                                            e,
                                                            unitIndex,
                                                            topicIndex
                                                        )
                                                    }
                                                    onDragEnd={handleDragEnd}
                                                    title="Drag to reorder"
                                                >
                                                    ⠿
                                                </span>

                                                <span className="topic-dot">
                                                    •
                                                </span>

                                                <input
                                                    value={topic.name}
                                                    onChange={(e) =>
                                                        updateTopicName(
                                                            unitIndex,
                                                            topicIndex,
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter topic name"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeTopic(
                                                            unitIndex,
                                                            topicIndex
                                                        )
                                                    }
                                                    aria-label="Remove topic"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        className="syllabus-add-topic"
                                        onClick={() => addTopic(unitIndex)}
                                    >
                                        + Add topic
                                    </button>
                                </article>
                            ))}

                            <button
                                type="button"
                                className="syllabus-add-unit"
                                onClick={addUnit}
                            >
                                + Add another unit
                            </button>

                            <div className="syllabus-save-area">
                                <p>
                                    Check your units and topics before
                                    saving them to your subject.
                                </p>

                                <button
                                    type="button"
                                    className="syllabus-save-btn"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving syllabus..."
                                        : "Save Syllabus ✓"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default SyllabusImporter;
