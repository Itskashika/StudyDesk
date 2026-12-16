const Subject = require("../models/Subject");

// CREATE SUBJECT
const createSubject = async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Subject name is required"
            });
        }

        const subject = await Subject.create({
            name: name.trim(),
            code,
            description,
            userId: req.user.userId
        });

        res.status(201).json({
            message: "Subject created successfully",
            subject
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This subject already exists"
            });
        }

        res.status(500).json({
            message: "Failed to create subject"
        });
    }
};


// GET ALL SUBJECTS OF LOGGED-IN USER
const getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: subjects.length,
            subjects
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch subjects"
        });
    }
};


// GET A SINGLE SUBJECT
const getSubjectById = async (req, res) => {
    try {
        const subject = await Subject.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        res.status(200).json({ subject });

    } catch (error) {
        res.status(400).json({
            message: "Invalid subject ID"
        });
    }
};


// UPDATE SUBJECT
const updateSubject = async (req, res) => {
    try {
        const { name, code, description } = req.body;

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                message: "Subject name cannot be empty"
            });
        }

        const updates = {};

        if (name !== undefined) updates.name = name.trim();
        if (code !== undefined) updates.code = code;
        if (description !== undefined) updates.description = description;

        const subject = await Subject.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        res.status(200).json({
            message: "Subject updated successfully",
            subject
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This subject name already exists"
            });
        }

        res.status(400).json({
            message: "Failed to update subject"
        });
    }
};


// DELETE SUBJECT
const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        res.status(200).json({
            message: "Subject deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid subject ID"
        });
    }
};


module.exports = {
    createSubject,
    getSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject
};