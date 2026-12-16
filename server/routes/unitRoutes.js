
const express = require("express");

const {
    createUnit,
    getUnits,
    updateUnit,
    deleteUnit,
    deleteSyllabus,
    previewSyllabus,
    saveSyllabus,
     updateTopicStatus
} = require("../controllers/unitController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Syllabus routes
router.post("/preview-syllabus", previewSyllabus);
router.post("/save-syllabus", saveSyllabus);
router.delete("/syllabus/:subjectId", deleteSyllabus);

// Existing unit routes
router.post("/", createUnit);
router.get("/", getUnits);
router.put("/:id", updateUnit);
router.delete("/:id", deleteUnit);

router.patch("/:unitId/topics/:topicId/status", updateTopicStatus);

module.exports = router;
