
const express = require("express");

const {
    previewQuestions,
    saveQuestionPaper,
    getQuestionPapers,
    getQuestionPaperById,
    deleteQuestionPaper,
     updateQuestionAttempted
} = require("../controllers/questionPaperController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/preview", previewQuestions);
router.post("/save", saveQuestionPaper);
router.get("/", getQuestionPapers);
router.get("/:id", getQuestionPaperById);
router.delete("/:id", deleteQuestionPaper);
router.patch(
    "/:paperId/questions/:questionId/attempted",
    updateQuestionAttempted
);

module.exports = router;
