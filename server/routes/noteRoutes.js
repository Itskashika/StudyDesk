const express = require("express");

const {
    createNote,
    getNotes,
    getNoteById,
    updateNote,
    deleteNote,
    uploadPdfNote,
    viewPdfNote
} = require("../controllers/noteController");

const protect = require("../middleware/authMiddleware");
const upload = require("../config/upload");
const router = express.Router();

// Protect all note routes
router.use(protect);

router.post("/", createNote);
router.post("/upload", upload.single("file"), uploadPdfNote);
router.get("/:id/view", viewPdfNote);
router.get("/", getNotes);
router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;