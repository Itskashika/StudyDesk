
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./QuestionPaperDetails.css";

function QuestionPaperDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();

    const [paper, setPaper] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    useEffect(() => {
        const fetchPaper = async () => {
            try {
                const response = await API.get(
                    `/question-papers/${id}`,
                    config
                );

                setPaper(response.data.questionPaper);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load question paper."
                );
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchPaper();
    }, [id, token]);

    const handleDelete = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this question paper?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/question-papers/${id}`, config);
            navigate("/question-papers");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete question paper."
            );
        }
    };

    if (loading) {
        return <div className="qp-details-page">Loading paper...</div>;
    }

    if (error || !paper) {
        return (
            <div className="qp-details-page">
                <p className="qp-error">{error || "Question paper not found."}</p>
                <button onClick={() => navigate("/question-papers")}>
                    ← Back to Question Papers
                </button>
            </div>
        );
    }

    return (
        <div className="qp-details-page">

            <button
                className="qp-back-btn"
                onClick={() => navigate("/question-papers")}
            >
                ← Back to Question Papers
            </button>

            <div className="qp-details-hero">
                <div>
                    <span className="qp-eyebrow">EXAM PREPARATION</span>
                    <h1>{paper.title}</h1>

                    <p>
                        {paper.subjectId?.name || "Subject"}
                        {paper.year ? ` · ${paper.year}` : ""}
                    </p>
                </div>

                <div className="qp-details-icon">📄</div>
            </div>

            <div className="qp-details-stats">
                <div>
                    <span>Total Questions</span>
                    <h2>{paper.questions?.length || 0}</h2>
                </div>

                <div>
                    <span>Examination Year</span>
                    <h2>{paper.year || "N/A"}</h2>
                </div>

                <div>
                    <span>Subject</span>
                    <h2>{paper.subjectId?.code || "N/A"}</h2>
                </div>
            </div>

            <div className="qp-details-heading">
                <div>
                    <h2>Question Paper</h2>
                    <p>All questions from this examination.</p>
                </div>

                <button
                    className="qp-delete-btn"
                    onClick={handleDelete}
                >
                    Delete Paper
                </button>
            </div>

            <div className="qp-details-questions">
                {paper.questions?.map((question, index) => (
                    <div
                        className="qp-detail-question"
                        key={question._id || index}
                    >
                        <div className="qp-detail-question-top">
                            <span>
                                QUESTION {question.questionNumber || index + 1}
                            </span>

                            <span>
                                {question.marks != null
                                    ? `${question.marks} Marks`
                                    : "Marks not specified"}
                            </span>
                        </div>

                        <p>{question.questionText}</p>

                        <div className="qp-detail-unit">
                            <span>Assigned Unit</span>

                            <strong>
                                {question.unitId
                                    ? `Unit ${question.unitId.unitNumber} - ${question.unitId.name}`
                                    : "Not assigned"}
                            </strong>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}

export default QuestionPaperDetails;