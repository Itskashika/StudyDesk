
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./PreparationTracker.css";

function PreparationTracker() {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState("");
    const [units, setUnits] = useState([]);
    const [papers, setPapers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [updatingTopic, setUpdatingTopic] = useState("");
    const [updatingQuestion, setUpdatingQuestion] = useState("");
    const [error, setError] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Fetch subjects
    const fetchSubjects = async () => {
        try {
            const response = await API.get("/subjects", config);
            const fetchedSubjects = response.data.subjects || [];

            setSubjects(fetchedSubjects);

            if (fetchedSubjects.length > 0) {
                setSelectedSubject(prev =>
                    fetchedSubjects.some(s => s._id === prev)
                        ? prev
                        : fetchedSubjects[0]._id
                );
            } else {
                setSelectedSubject("");
                setUnits([]);
                setPapers([]);
                setLoading(false);
            }
        } catch (err) {
            setError("Unable to load subjects.");
            setLoading(false);
        }
    };

    // Fetch units and question papers for selected subject
    const fetchUnits = async (subjectId) => {
        if (!subjectId) {
            setUnits([]);
            setPapers([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const [unitResponse, paperResponse] = await Promise.all([
                API.get(`/units?subjectId=${subjectId}`, config),
                API.get(`/question-papers?subjectId=${subjectId}`, config)
            ]);

            setUnits(unitResponse.data.units || []);
            setPapers(paperResponse.data.questionPapers || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load syllabus and previous-year questions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchSubjects();
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchUnits(selectedSubject);
        }
    }, [selectedSubject, token]);

    // Overall topic progress
    const allTopics = useMemo(
        () => units.flatMap(unit => unit.topics || []),
        [units]
    );

    const completedTopics = allTopics.filter(
        topic => topic.status === "Completed"
    ).length;

    const totalTopics = allTopics.length;

    const progress = totalTopics
        ? Math.round((completedTopics / totalTopics) * 100)
        : 0;

    // Update topic status
    const updateTopicStatus = async (unitId, topicId, status) => {
        try {
            setUpdatingTopic(topicId);
            setError("");

            const response = await API.patch(
                `/units/${unitId}/topics/${topicId}/status`,
                { status },
                config
            );

            setUnits(prev =>
                prev.map(unit => ({
                    ...unit,
                    topics: (unit.topics || []).map(topic =>
                        topic._id === topicId
                            ? { ...topic, ...response.data.topic }
                            : topic
                    )
                }))
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update topic progress."
            );
        } finally {
            setUpdatingTopic("");
        }
    };

    // Get questions belonging to a particular unit
    const getUnitQuestions = (unitId) => {
        return papers.flatMap(paper =>
            (paper.questions || [])
                .filter(question => {
                    const questionUnitId =
                        typeof question.unitId === "object"
                            ? question.unitId?._id
                            : question.unitId;

                    return questionUnitId === unitId;
                })
                .map(question => ({
                    ...question,
                    paperId: paper._id,
                    paperTitle: paper.title,
                    paperYear: paper.year
                }))
        );
    };

    // Update attempted status of a question
    const updateQuestionAttempted = async (
        paperId,
        questionId,
        attempted
    ) => {
        try {
            setUpdatingQuestion(questionId);
            setError("");

            const response = await API.patch(
                `/question-papers/${paperId}/questions/${questionId}/attempted`,
                { attempted },
                config
            );

            setPapers(prev =>
                prev.map(paper =>
                    paper._id === paperId
                        ? {
                            ...paper,
                            questions: (paper.questions || []).map(question =>
                                question._id === questionId
                                    ? {
                                        ...question,
                                        attempted: response.data.question.attempted
                                    }
                                    : question
                            )
                        }
                        : paper
                )
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update question practice status."
            );
        } finally {
            setUpdatingQuestion("");
        }
    };

    // Unit syllabus progress
    const getUnitProgress = (unit) => {
        const topics = unit.topics || [];

        if (!topics.length) return 0;

        const completed = topics.filter(
            topic => topic.status === "Completed"
        ).length;

        return Math.round((completed / topics.length) * 100);
    };

    // Topic status styling
    const statusClass = (status) => {
        switch (status) {
            case "Completed":
                return "tracker-status-completed";
            case "In Progress":
                return "tracker-status-progress";
            case "Needs Revision":
                return "tracker-status-revision";
            default:
                return "tracker-status-pending";
        }
    };

    return (
        <div className="preparation-page">

            {/* Back Button */}
            <button
                className="tracker-back-button"
                onClick={() => navigate(-1)}
            >
                ← Back
            </button>

            {/* Hero */}
            <div className="preparation-hero">
                <div>
                    <span className="qp-eyebrow">
                        YOUR EXAM JOURNEY
                    </span>

                    <h1>Preparation Tracker</h1>

                    <p>
                        Track your syllabus, practice previous-year
                        questions and see how close you are to exam readiness.
                    </p>
                </div>

                <div className="preparation-hero-icon">🎯</div>
            </div>

            {/* Subject Selection */}
            <div className="preparation-subject-select">
                <div>
                    <h3>Select Subject</h3>
                    <p>Choose a subject to track your preparation.</p>
                </div>

                <select
                    value={selectedSubject}
                    onChange={e => setSelectedSubject(e.target.value)}
                >
                    {subjects.length === 0 && (
                        <option value="">No subjects available</option>
                    )}

                    {subjects.map(subject => (
                        <option key={subject._id} value={subject._id}>
                            {subject.name}
                        </option>
                    ))}
                </select>
            </div>

            {error && (
                <div className="tracker-error">{error}</div>
            )}

            {loading ? (
                <div className="tracker-empty">
                    Loading your preparation tracker...
                </div>
            ) : !selectedSubject ? (
                <div className="tracker-empty">
                    <span>📚</span>
                    <h3>No subjects found</h3>
                    <p>Add a subject to start tracking your preparation.</p>
                </div>
            ) : units.length === 0 ? (
                <div className="tracker-empty">
                    <span>📖</span>
                    <h3>No syllabus added yet</h3>
                    <p>
                        Import a syllabus from the My Subjects page
                        to start tracking topics.
                    </p>
                </div>
            ) : (
                <>
                    {/* Overall Progress */}
                    <div className="tracker-overview">

                        <div className="tracker-overview-info">
                            <span>OVERALL PREPARATION</span>
                            <h2>{progress}%</h2>
                            <p>
                                {completedTopics} of {totalTopics} topics completed
                            </p>
                        </div>

                        <div className="tracker-main-progress">
                            <div className="tracker-progress-track">
                                <div
                                    className="tracker-progress-fill"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <div className="tracker-progress-labels">
                                <span>Getting started</span>
                                <span>Exam ready</span>
                            </div>
                        </div>

                    </div>

                    {/* Statistics */}
                    <div className="tracker-stats">

                        <div>
                            <span>Total Units</span>
                            <h2>{units.length}</h2>
                        </div>

                        <div>
                            <span>Total Topics</span>
                            <h2>{totalTopics}</h2>
                        </div>

                        <div>
                            <span>Completed</span>
                            <h2>{completedTopics}</h2>
                        </div>

                        <div>
                            <span>Needs Revision</span>
                            <h2>
                                {
                                    allTopics.filter(
                                        topic => topic.status === "Needs Revision"
                                    ).length
                                }
                            </h2>
                        </div>

                    </div>

                    {/* Unit Cards */}
                    <div className="tracker-section-heading">
                        <div>
                            <h2>Your Syllabus & Question Practice</h2>
                            <p>
                                Complete topics and practise every
                                previous-year question unit-wise.
                            </p>
                        </div>
                    </div>

                    <div className="tracker-units">

                        {units.map(unit => {
                            const unitProgress = getUnitProgress(unit);
                            const unitTopics = unit.topics || [];
                            const unitQuestions = getUnitQuestions(unit._id);

                            const attemptedCount = unitQuestions.filter(
                                question => question.attempted
                            ).length;

                            return (
                                <div
                                    className="tracker-unit-card"
                                    key={unit._id}
                                >

                                    {/* Unit Header */}
                                    <div className="tracker-unit-header">
                                        <div>
                                            <span>
                                                UNIT {unit.unitNumber}
                                            </span>

                                            <h3>{unit.name}</h3>

                                            <p>
                                                {unitTopics.length} Topics
                                            </p>
                                        </div>

                                        <div className="tracker-unit-percentage">
                                            {unitProgress}%
                                        </div>
                                    </div>

                                    {/* Unit Progress */}
                                    <div className="tracker-unit-progress">
                                        <div
                                            style={{
                                                width: `${unitProgress}%`
                                            }}
                                        />
                                    </div>

                                    {/* Topics */}
                                    <div className="tracker-topic-list">

                                        {unitTopics.map((topic, index) => (
                                            <div
                                                className="tracker-topic"
                                                key={topic._id}
                                            >
                                                <div className="tracker-topic-info">
                                                    <span className="tracker-topic-number">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>

                                                    <span className="tracker-topic-name">
                                                        {topic.name}
                                                    </span>
                                                </div>

                                                <div className="tracker-topic-actions">

                                                    <span className={`tracker-status ${statusClass(topic.status)}`}>
                                                        {topic.status}
                                                    </span>

                                                    <select
                                                        value={topic.status}
                                                        disabled={updatingTopic === topic._id}
                                                        onChange={e =>
                                                            updateTopicStatus(
                                                                unit._id,
                                                                topic._id,
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option>Not Started</option>
                                                        <option>In Progress</option>
                                                        <option>Completed</option>
                                                        <option>Needs Revision</option>
                                                    </select>

                                                </div>
                                            </div>
                                        ))}

                                        {unitTopics.length === 0 && (
                                            <p className="tracker-no-topics">
                                                No topics in this unit.
                                            </p>
                                        )}

                                    </div>

                                    {/* Previous Year Questions */}
                                    <div className="tracker-questions-section">

                                        <div className="tracker-questions-heading">
                                            <div>
                                                <h4>Previous Year Questions</h4>
                                                <p>
                                                    Questions collected from all saved papers
                                                </p>
                                            </div>

                                            <span className="tracker-question-count">
                                                {attemptedCount}/{unitQuestions.length} attempted
                                            </span>
                                        </div>

                                        {unitQuestions.length === 0 ? (
                                            <p className="tracker-no-questions">
                                                No previous-year questions assigned to this unit yet.
                                            </p>
                                        ) : (
                                            <div className="tracker-question-list">

                                                {unitQuestions.map((question, index) => (
                                                    <div
                                                        className={`tracker-question ${
                                                            question.attempted
                                                                ? "tracker-question-attempted"
                                                                : ""
                                                        }`}
                                                        key={`${question.paperId}-${question._id}`}
                                                    >

                                                        <div className="tracker-question-content">
                                                            <span className="tracker-question-number">
                                                                Q{index + 1}
                                                            </span>

                                                            <div>
                                                                <p>
                                                                    {question.questionText}
                                                                </p>

                                                                <span className="tracker-question-source">
                                                                    {question.paperTitle}
                                                                    {question.paperYear
                                                                        ? ` • ${question.paperYear}`
                                                                        : ""}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <label className="tracker-attempted-control">
                                                            <input
                                                                type="checkbox"
                                                                checked={Boolean(question.attempted)}
                                                                disabled={updatingQuestion === question._id}
                                                                onChange={e =>
                                                                    updateQuestionAttempted(
                                                                        question.paperId,
                                                                        question._id,
                                                                        e.target.checked
                                                                    )
                                                                }
                                                            />

                                                            <span>Attempted</span>
                                                        </label>

                                                    </div>
                                                ))}

                                            </div>
                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                </>
            )}

        </div>
    );
}

export default PreparationTracker;
