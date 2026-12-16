
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import QuestionPaperImporter from "../components/questionPapers/QuestionPaperImporter";
import "./QuestionPapers.css";
import { useNavigate } from "react-router-dom";

function QuestionPapers() {
    const { token } = useAuth();

    const [papers, setPapers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchPapers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                "/question-papers",
                config
            );

            setPapers(response.data.questionPapers || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch question papers."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await API.get("/subjects", config);
            setSubjects(response.data.subjects || []);
        } catch (err) {
            console.error("Unable to fetch subjects:", err);
        }
    };

    useEffect(() => {
        if (token) {
            fetchPapers();
            fetchSubjects();
        }
    }, [token]);

    return (
        <div className="question-papers-page">

            <div className="question-papers-hero">
                <div>
                    <span className="qp-eyebrow">
                        EXAM PREPARATION
                    </span>

                    <h1>Previous Year Question Papers</h1>

                    <p>
                        Organise past papers, explore unit-wise
                        questions and prepare smarter for exams.
                    </p>
                </div>

                <div className="qp-hero-icon">📚</div>
            </div>

            {/* Question Paper Importer */}
            <QuestionPaperImporter
                subjects={subjects}
                token={token}
                onSaved={fetchPapers}
            />

            <div className="qp-stats">
                <div className="qp-stat-card">
                    <span>Total Papers</span>
                    <h2>{papers.length}</h2>
                </div>
            </div>

            <div className="qp-section-heading">
                <div>
                    <h2>Your Question Papers</h2>
                    <p>
                        All your saved examination papers in one place.
                    </p>
                </div>
            </div>

            {loading ? (
                <p>Loading question papers...</p>
            ) : error ? (
                <p className="qp-error">{error}</p>
            ) : papers.length === 0 ? (
                <div className="qp-empty-state">
                    <div>📝</div>
                    <h3>No question papers yet</h3>
                    <p>
                        Import your first previous year question
                        paper to get started.
                    </p>
                </div>
            ) : (
                <div className="qp-papers-grid">
                    {papers.map((paper) => (
                        <div
    className="qp-paper-card"
    key={paper._id}
    onClick={() => navigate(`/question-papers/${paper._id}`)}
    style={{ cursor: "pointer" }}
>
                            <div className="qp-paper-top">
                                <span className="qp-paper-icon">
                                    📄
                                </span>

                                <span className="qp-year">
                                    {paper.year || "Year N/A"}
                                </span>
                            </div>

                            <h3>{paper.title}</h3>

                            <p>
                                {paper.subjectId?.name || "Subject"}
                            </p>

                            <div className="qp-paper-meta">
                                <span>
                                    {paper.questions.length} Questions
                                </span>

                                <span>
                                    {paper.subjectId?.code || ""}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

export default QuestionPapers;
