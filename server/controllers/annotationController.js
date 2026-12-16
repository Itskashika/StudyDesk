
const mongoose = require("mongoose");
const Annotation = require("../models/Annotation");
const Note = require("../models/Note");

// CREATE ANNOTATION
const createAnnotation = async (req, res) => {
    try {
        const {
            noteId,
            pageNumber,
            type,
            selectedText,
            color,
            comment,
            rectangles
        } = req.body;

        if (!mongoose.isValidObjectId(noteId)) {
            return res.status(400).json({
                message: "Invalid PDF note ID"
            });
        }

        if (!Number.isInteger(Number(pageNumber)) || Number(pageNumber) < 1) {
            return res.status(400).json({
                message: "Valid page number is required"
            });
        }

        if (!["highlight", "underline", "comment"].includes(type)) {
            return res.status(400).json({
                message: "Invalid annotation type"
            });
        }

        // Confirm that this PDF belongs to the logged-in user
        const note = await Note.findOne({
            _id: noteId,
            userId: req.user.userId,
            noteType: "pdf"
        });

        if (!note) {
            return res.status(404).json({
                message: "PDF note not found"
            });
        }

        const annotation = await Annotation.create({
            noteId,
            userId: req.user.userId,
            pageNumber: Number(pageNumber),
            type,
            selectedText: selectedText || "",
            color: color || "#ffeb3b",
            comment: comment || "",
            rectangles: Array.isArray(rectangles) ? rectangles : []
        });

        res.status(201).json({
            message: "Annotation created successfully",
            annotation
        });

    } catch (error) {
        console.error("Create annotation error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Failed to create annotation"
        });
    }
};


// GET ANNOTATIONS FOR A PDF
const getAnnotationsByNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        if (!mongoose.isValidObjectId(noteId)) {
            return res.status(400).json({
                message: "Invalid PDF note ID"
            });
        }

        const note = await Note.findOne({
            _id: noteId,
            userId: req.user.userId,
            noteType: "pdf"
        });

        if (!note) {
            return res.status(404).json({
                message: "PDF note not found"
            });
        }

        const annotations = await Annotation.find({
            noteId,
            userId: req.user.userId
        }).sort({
            pageNumber: 1,
            createdAt: 1
        });

        res.status(200).json({
            count: annotations.length,
            annotations
        });

    } catch (error) {
        console.error("Get annotations error:", error);

        res.status(500).json({
            message: "Failed to fetch annotations"
        });
    }
};


// UPDATE ANNOTATION
const updateAnnotation = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            selectedText,
            color,
            comment,
            rectangles
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid annotation ID"
            });
        }

        const annotation = await Annotation.findOne({
            _id: id,
            userId: req.user.userId
        });

        if (!annotation) {
            return res.status(404).json({
                message: "Annotation not found"
            });
        }

        if (selectedText !== undefined) {
            annotation.selectedText = selectedText;
        }

        if (color !== undefined) {
            annotation.color = color;
        }

        if (comment !== undefined) {
            annotation.comment = comment;
        }

        if (rectangles !== undefined) {
            if (!Array.isArray(rectangles)) {
                return res.status(400).json({
                    message: "Rectangles must be an array"
                });
            }

            annotation.rectangles = rectangles;
        }

        await annotation.save();

        res.status(200).json({
            message: "Annotation updated successfully",
            annotation
        });

    } catch (error) {
        console.error("Update annotation error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Failed to update annotation"
        });
    }
};


// DELETE ANNOTATION
const deleteAnnotation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid annotation ID"
            });
        }

        const annotation = await Annotation.findOneAndDelete({
            _id: id,
            userId: req.user.userId
        });

        if (!annotation) {
            return res.status(404).json({
                message: "Annotation not found"
            });
        }

        res.status(200).json({
            message: "Annotation deleted successfully"
        });

    } catch (error) {
        console.error("Delete annotation error:", error);

        res.status(500).json({
            message: "Failed to delete annotation"
        });
    }
};


module.exports = {
    createAnnotation,
    getAnnotationsByNote,
    updateAnnotation,
    deleteAnnotation
};
