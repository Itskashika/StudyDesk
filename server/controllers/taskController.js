
const Task = require("../models/Task");
const Subject = require("../models/Subject");
const mongoose = require("mongoose");

// CREATE TASK
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            dueDate,
            priority,
            subjectId
        } = req.body;

        if (!title || !title.trim() || !dueDate) {
            return res.status(400).json({
                message: "Title and due date are required"
            });
        }

        if (isNaN(Date.parse(dueDate))) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        // Validate subject ownership if provided
        if (subjectId) {
            if (!mongoose.Types.ObjectId.isValid(subjectId)) {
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
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            dueDate,
            priority,
            subjectId: subjectId || null,
            userId: req.user.userId
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to create task",
            error: error.message
        });
    }
};


// GET ALL TASKS


const getTasks = async (req, res) => {
    try {
        const { status, priority, subjectId, search, sort } = req.query;

        // Base condition: only logged-in user's tasks
        const filter = {
            userId: req.user.userId
        };

        // Filter by status
        if (status) {
            if (!["Pending", "Completed"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            filter.status = status;
        }

        // Filter by priority
        if (priority) {
            if (!["Low", "Medium", "High"].includes(priority)) {
                return res.status(400).json({
                    message: "Invalid priority"
                });
            }

            filter.priority = priority;
        }

        // Filter by subject
        if (subjectId) {
            if (!mongoose.Types.ObjectId.isValid(subjectId)) {
                return res.status(400).json({
                    message: "Invalid subject ID"
                });
            }

            filter.subjectId = subjectId;
        }

        // Search by task title
        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        // Sort tasks by due date
        const sortOption =
            sort === "oldest"
                ? { dueDate: 1 }
                : { dueDate: -1 };

        const tasks = await Task.find(filter)
            .populate("subjectId", "name code")
            .sort(sortOption);

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
};

// GET SINGLE TASK
const getTaskById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        }).populate("subjectId", "name code");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({ task });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch task"
        });
    }
};


// UPDATE TASK
const updateTask = async (req, res) => {
    try {
        const {
            title,
            description,
            dueDate,
            priority,
            status,
            subjectId
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Title cannot be empty"
                });
            }
            updates.title = title.trim();
        }

        if (description !== undefined) {
            updates.description = description;
        }

        if (dueDate !== undefined) {
            if (isNaN(Date.parse(dueDate))) {
                return res.status(400).json({
                    message: "Invalid due date"
                });
            }
            updates.dueDate = dueDate;
        }

        if (priority !== undefined) {
            if (!["Low", "Medium", "High"].includes(priority)) {
                return res.status(400).json({
                    message: "Priority must be Low, Medium or High"
                });
            }
            updates.priority = priority;
        }

        if (status !== undefined) {
            if (!["Pending", "Completed"].includes(status)) {
                return res.status(400).json({
                    message: "Status must be Pending or Completed"
                });
            }
            updates.status = status;
        }

        if (subjectId !== undefined) {
            if (subjectId === null || subjectId === "") {
                updates.subjectId = null;
            } else {
                if (!mongoose.Types.ObjectId.isValid(subjectId)) {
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

                updates.subjectId = subjectId;
            }
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            { $set: updates },
            {
               returnDocument: "after",
                runValidators: true
            }
        ).populate("subjectId", "name code");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update task"
        });
    }
};


// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete task"
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
