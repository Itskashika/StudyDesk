
const QuestionPaper = require("../models/QuestionPaper");
const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const parseQuestions = require("../utils/questionParser");

// Preview parsed questions
const previewQuestions = async (req, res) => {
    try {
        const { questionText } = req.body;

        if (!questionText || !questionText.trim()) {
            return res.status(400).json({
                message: "Please paste your question paper text."
            });
        }

        const questions = parseQuestions(questionText);

        res.status(200).json({
            message: "Questions extracted successfully.",
            count: questions.length,
            questions
        });

    } catch (error) {
        res.status(400).json({
            message: error.message || "Failed to extract questions."
        });
    }
};

// Save question paper
const saveQuestionPaper = async (req, res) => {
    try {
        const {
            title,
            subjectId,
            year,
            questions
        } = req.body;

        const userId = req.user.userId;

        if (
            !title?.trim() ||
            !subjectId ||
            !Array.isArray(questions) ||
            questions.length === 0
        ) {
            return res.status(400).json({
                message: "Paper title, subject and questions are required."
            });
        }

        // Verify subject ownership
        const subject = await Subject.findOne({
            _id: subjectId,
            userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found."
            });
        }

        // Validate and prepare questions
        const preparedQuestions = [];

        for (const question of questions) {
            if (!question.questionText?.trim()) {
                return res.status(400).json({
                    message: "Question text cannot be empty."
                });
            }

            let unitId = null;

            if (question.unitId) {
                const unit = await Unit.findOne({
                    _id: question.unitId,
                    subjectId,
                    userId
                });

                if (!unit) {
                    return res.status(400).json({
                        message: "One or more selected units are invalid."
                    });
                }

                unitId = unit._id;
            }

            preparedQuestions.push({
                questionText: question.questionText.trim(),
                questionNumber: question.questionNumber || "",
                unitId,
                marks: question.marks ?? null
            });
        }

        // Create a separate paper record
        const questionPaper = await QuestionPaper.create({
            title: title.trim(),
            subjectId,
            userId,
            year: year ? Number(year) : null,
            questions: preparedQuestions
        });

        res.status(201).json({
            message: "Question paper saved successfully.",
            questionPaper
        });

    } catch (error) {
        console.error("Save question paper error:", error);

        res.status(500).json({
            message: "Failed to save question paper."
        });
    }
};

// Get all question papers
const getQuestionPapers = async (req, res) => {
    try {
        const { subjectId } = req.query;

        const filter = {
            userId: req.user.userId
        };

        if (subjectId) {
            filter.subjectId = subjectId;
        }

        const questionPapers = await QuestionPaper.find(filter)
            .populate("subjectId", "name code")
            .populate("questions.unitId", "name unitNumber")
            .sort({ year: -1, createdAt: -1 });

        res.status(200).json({
            message: "Question papers fetched successfully.",
            count: questionPapers.length,
            questionPapers
        });

    } catch (error) {
        console.error("Fetch question papers error:", error);

        res.status(500).json({
            message: "Failed to fetch question papers."
        });
    }
};

const getQuestionPaperById = async (req, res) => {
    try {
        const questionPaper = await QuestionPaper.findOne({
            _id: req.params.id,
            userId: req.user.userId
        })
            .populate("subjectId", "name code")
            .populate("questions.unitId", "name unitNumber");

        if (!questionPaper) {
            return res.status(404).json({
                message: "Question paper not found."
            });
        }

        res.status(200).json({
            message: "Question paper fetched successfully.",
            questionPaper
        });

    } catch (error) {
        console.error("Fetch question paper error:", error);

        res.status(500).json({
            message: "Failed to fetch question paper."
        });
    }
};

const deleteQuestionPaper = async (req, res) => {
    try {
        const questionPaper = await QuestionPaper.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!questionPaper) {
            return res.status(404).json({
                message: "Question paper not found."
            });
        }

        res.status(200).json({
            message: "Question paper deleted successfully."
        });

    } catch (error) {
        console.error("Delete question paper error:", error);

        res.status(500).json({
            message: "Failed to delete question paper."
        });
    }
};
const updateQuestionAttempted = async (req, res) => {
    try {
        const { paperId, questionId } = req.params;
        const { attempted } = req.body;

        if (typeof attempted !== "boolean") {
            return res.status(400).json({
                message: "Attempted status must be true or false."
            });
        }

        const paper = await QuestionPaper.findOne({
            _id: paperId,
            userId: req.user.userId
        });

        if (!paper) {
            return res.status(404).json({
                message: "Question paper not found."
            });
        }

        const question = paper.questions.id(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found."
            });
        }

        question.attempted = attempted;

        await paper.save();

        res.status(200).json({
            message: "Question practice status updated.",
            question
        });

    } catch (error) {
        console.error("Update question attempt error:", error);

        res.status(500).json({
            message: "Failed to update question practice status."
        });
    }
};


module.exports = {
    previewQuestions,
    saveQuestionPaper,
     getQuestionPapers,
      getQuestionPaperById,
        deleteQuestionPaper,
          updateQuestionAttempted
};
