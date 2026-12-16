
const express = require("express");

const {
    createAnnotation,
    getAnnotationsByNote,
    updateAnnotation,
    deleteAnnotation
} = require("../controllers/annotationController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All annotation routes require authentication
router.use(protect);

// Create annotation
router.post("/", createAnnotation);

// Get all annotations belonging to a PDF
router.get("/note/:noteId", getAnnotationsByNote);

// Update annotation
router.put("/:id", updateAnnotation);

// Delete annotation
router.delete("/:id", deleteAnnotation);

module.exports = router;
