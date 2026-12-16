
const mongoose = require("mongoose");
const Note = require("../models/Note");
const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const fs = require("fs");

// CREATE NOTE
const createNote = async (req, res) => {
    try {
        const { title, content, tags, subjectId, unitId } = req.body;

        if (!title || !title.trim() || !content || !content.trim()) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        if (!mongoose.isValidObjectId(subjectId)) {
            return res.status(400).json({
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: subjectId,
            userId: req.user.userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        // Validate unit if provided
        if (unitId) {
            if (!mongoose.isValidObjectId(unitId)) {
                return res.status(400).json({
                    message: "Invalid unit ID"
                });
            }

            const unit = await Unit.findOne({
                _id: unitId,
                subjectId,
                userId: req.user.userId
            });

            if (!unit) {
                return res.status(404).json({
                    message: "Unit not found for this subject"
                });
            }
        }

        const note = await Note.create({
            title: title.trim(),
            content,
            tags: Array.isArray(tags) ? tags : [],
            subjectId,
            unitId: unitId || null,
            userId: req.user.userId
        });

        res.status(201).json({
            message: "Note created successfully",
            note
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create note"
        });
    }
};


// GET ALL NOTES WITH OPTIONAL SEARCH AND FILTERS
const getNotes = async (req, res) => {
    try {
        const { subjectId, unitId, tag, search } = req.query;

        const filter = {
            userId: req.user.userId
        };

        if (subjectId) {
            if (!mongoose.isValidObjectId(subjectId)) {
                return res.status(400).json({
                    message: "Invalid subject ID"
                });
            }

            filter.subjectId = subjectId;
        }

        if (unitId) {
            if (!mongoose.isValidObjectId(unitId)) {
                return res.status(400).json({
                    message: "Invalid unit ID"
                });
            }

            filter.unitId = unitId;
        }

        if (tag) {
            filter.tags = {
                $in: [tag]
            };
        }

        if (search && search.trim()) {
            const safeSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { title: { $regex: safeSearch, $options: "i" } },
                { content: { $regex: safeSearch, $options: "i" } }
            ];
        }

        const notes = await Note.find(filter)
            .populate("subjectId", "name code")
            .populate("unitId", "name unitNumber")
            .sort({ updatedAt: -1 });

        res.status(200).json({
            count: notes.length,
            notes
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notes"
        });
    }
};


// GET SINGLE NOTE
const getNoteById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.userId
        })
            .populate("subjectId", "name code")
            .populate("unitId", "name unitNumber");

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json({ note });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch note"
        });
    }
};


// UPDATE NOTE
const updateNote = async (req, res) => {
    try {
        const { title, content, tags, subjectId, unitId } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Title cannot be empty"
                });
            }

            note.title = title.trim();
        }

        if (content !== undefined) {
            if (typeof content !== "string" || !content.trim()) {
                return res.status(400).json({
                    message: "Content cannot be empty"
                });
            }

            note.content = content;
        }

        if (tags !== undefined) {
            if (!Array.isArray(tags) ||
                !tags.every(tag => typeof tag === "string")) {
                return res.status(400).json({
                    message: "Tags must be an array of strings"
                });
            }

            note.tags = tags;
        }

        // Validate new subject if provided
        if (subjectId !== undefined) {
            if (!mongoose.isValidObjectId(subjectId)) {
                return res.status(400).json({
                    message: "Invalid subject ID"
                });
            }

            const subject = await Subject.findOne({
                _id: subjectId,
                userId: req.user.userId
            });

            if (!subject) {
                return res.status(404).json({
                    message: "Subject not found"
                });
            }

            note.subjectId = subjectId;
        }

        // Update or remove unit
        if (unitId !== undefined) {
            if (unitId === null || unitId === "") {
                note.unitId = null;
            } else {
                if (!mongoose.isValidObjectId(unitId)) {
                    return res.status(400).json({
                        message: "Invalid unit ID"
                    });
                }

                note.unitId = unitId;
            }
        }

        // Ensure the final unit belongs to the final subject
        if (note.unitId) {
            const unit = await Unit.findOne({
                _id: note.unitId,
                subjectId: note.subjectId,
                userId: req.user.userId
            });

            if (!unit) {
                return res.status(400).json({
                    message: "The selected unit does not belong to this subject"
                });
            }
        }

        await note.save();

        res.status(200).json({
            message: "Note updated successfully",
            note
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update note"
        });
    }
};


// DELETE NOTE
const deleteNote = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete note"
        });
    }
};

// UPLOAD PDF NOTE
const uploadPdfNote = async (req, res) => {
    let uploadedFilePath = null;

    try {
        const { title, subjectId, unitId, tags } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF file"
            });
        }

        uploadedFilePath = req.file.path;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "PDF title is required"
            });
        }

        if (!mongoose.isValidObjectId(subjectId)) {
            return res.status(400).json({
                message: "Invalid subject ID"
            });
        }

        const subject = await Subject.findOne({
            _id: subjectId,
            userId: req.user.userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        if (unitId) {
            if (!mongoose.isValidObjectId(unitId)) {
                return res.status(400).json({
                    message: "Invalid unit ID"
                });
            }

            const unit = await Unit.findOne({
                _id: unitId,
                subjectId,
                userId: req.user.userId
            });

            if (!unit) {
                return res.status(404).json({
                    message: "Unit not found for this subject"
                });
            }
        }

        const parsedTags = tags
            ? JSON.parse(tags)
            : [];

        if (
            !Array.isArray(parsedTags) ||
            !parsedTags.every(tag => typeof tag === "string")
        ) {
            return res.status(400).json({
                message: "Tags must be an array of strings"
            });
        }

        const note = await Note.create({
            title: title.trim(),
            noteType: "pdf",
            content: "",
            fileName: req.file.originalname,
            filePath: req.file.path,
            tags: parsedTags,
            subjectId,
            unitId: unitId || null,
            userId: req.user.userId
        });

        const safeNote = note.toObject();

// Never expose the server's local file path
delete safeNote.filePath;

res.status(201).json({
    message: "PDF uploaded successfully",
    note: safeNote
});

    } catch (error) {
        // Remove uploaded file if database creation fails
        if (uploadedFilePath) {
            const fs = require("fs");

            if (fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }
        }

        if (error instanceof SyntaxError) {
            return res.status(400).json({
                message: "Tags must contain valid JSON"
            });
        }

        res.status(500).json({
            message: "Failed to upload PDF"
        });
    }
};
// VIEW PDF NOTE
const viewPdfNote = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        // Find PDF belonging to the logged-in user
        const note = await Note.findOne({
            _id: id,
            userId: req.user.userId,
            noteType: "pdf"
        });

        if (!note) {
            return res.status(404).json({
                message: "PDF note not found"
            });
        }

        // Check whether the PDF file exists
        if (!note.filePath || !fs.existsSync(note.filePath)) {
            return res.status(404).json({
                message: "PDF file not found on server"
            });
        }

        // Send PDF to the browser for viewing
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", "inline");
        res.setHeader("Cache-Control", "private, no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");

        const pdfStream = fs.createReadStream(note.filePath);

        pdfStream.on("error", (error) => {
            console.error("PDF streaming error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Failed to open PDF"
                });
            } else {
                res.destroy(error);
            }
        });

        pdfStream.pipe(res);

    } catch (error) {
        res.status(500).json({
            message: "Failed to view PDF"
        });
    }
};



module.exports = {
    createNote,
    getNotes,
    getNoteById,
    updateNote,
    deleteNote,
    uploadPdfNote,
     viewPdfNote
};
