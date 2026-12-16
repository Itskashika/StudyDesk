
const Unit = require("../models/Unit");
const Subject = require("../models/Subject");
const parseSyllabus = require("../utils/syllabusParser");
// Create a new unit
const createUnit = async (req, res) => {
    try {
        const { name, unitNumber, description, subjectId } = req.body;
        const userId = req.user.userId;

        const subject = await Subject.findOne({
            _id: subjectId,
            userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        const unit = await Unit.create({
            name,
            unitNumber,
            description,
            subjectId,
            userId
        });

        res.status(201).json({
            message: "Unit created successfully",
            unit
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "This unit number already exists for this subject"
            });
        }

        res.status(500).json({
            message: "Failed to create unit",
            error: error.message
        });
    }
};

// Get all units for a subject
const getUnits = async (req, res) => {
    try {
        const { subjectId } = req.query;
        const userId = req.user.userId;

        const filter = { userId };

        if (subjectId) {
            filter.subjectId = subjectId;
        }

        const units = await Unit.find(filter)
            .populate("subjectId", "name code")
            .sort({ unitNumber: 1 });

        res.status(200).json({
            message: "Units fetched successfully",
            count: units.length,
            units
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch units",
            error: error.message
        });
    }
};

// Update a unit
const updateUnit = async (req, res) => {
    try {
        const { name, unitNumber, description } = req.body;
        const userId = req.user.userId;

        const unit = await Unit.findOne({
            _id: req.params.id,
            userId
        });

        if (!unit) {
            return res.status(404).json({
                message: "Unit not found"
            });
        }

        if (name !== undefined) unit.name = name;
        if (unitNumber !== undefined) unit.unitNumber = unitNumber;
        if (description !== undefined) unit.description = description;

        await unit.save();

        res.status(200).json({
            message: "Unit updated successfully",
            unit
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "This unit number already exists for this subject"
            });
        }

        res.status(500).json({
            message: "Failed to update unit",
            error: error.message
        });
    }
};

// Delete a unit
const deleteUnit = async (req, res) => {
    try {
        const unit = await Unit.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!unit) {
            return res.status(404).json({
                message: "Unit not found"
            });
        }

        res.status(200).json({
            message: "Unit deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete unit",
            error: error.message
        });
    }
};

// Parse pasted syllabus text and return a preview
const previewSyllabus = async (req, res) => {
    try {
        const { syllabusText } = req.body;

        if (!syllabusText || !syllabusText.trim()) {
            return res.status(400).json({
                message: "Please paste your syllabus text."
            });
        }

        const units = parseSyllabus(syllabusText);

        res.status(200).json({
            message: "Syllabus parsed successfully",
            count: units.length,
            units
        });

    } catch (error) {
        res.status(400).json({
            message: error.message || "Failed to parse syllabus."
        });
    }
};

// Delete the complete syllabus of a subject
const deleteSyllabus = async (req, res) => {
    try {
        const { subjectId } = req.params;
        const userId = req.user.userId;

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

        // Delete all units and their embedded topics
        const result = await Unit.deleteMany({
            subjectId,
            userId
        });

        res.status(200).json({
            message: "Syllabus deleted successfully.",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        console.error("Delete syllabus error:", error);

        res.status(500).json({
            message: "Failed to delete syllabus."
        });
    }
};

const saveSyllabus = async (req, res) => {
    try {
        const { subjectId, units } = req.body;

        if (!subjectId || !Array.isArray(units) || units.length === 0) {
            return res.status(400).json({
                message: "Subject and syllabus units are required."
            });
        }

        // Verify that the subject belongs to the logged-in user
        const subject = await Subject.findOne({
            _id: subjectId,
            userId: req.user.userId
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found."
            });
        }

        // Validate unit numbers
        const unitNumbers = units.map(unit => Number(unit.unitNumber));

        if (
            unitNumbers.some(number => !Number.isInteger(number) || number < 1) ||
            new Set(unitNumbers).size !== unitNumbers.length
        ) {
            return res.status(400).json({
                message: "Invalid or duplicate unit numbers."
            });
        }

        for (const unit of units) {
            if (!unit.name?.trim() || !Array.isArray(unit.topics)) {
                return res.status(400).json({
                    message: "Each unit must have a name and topics."
                });
            }

            const topicNames = unit.topics.map(topic =>
                typeof topic === "string"
                    ? topic.trim()
                    : topic.name?.trim()
            );

            if (topicNames.some(name => !name)) {
                return res.status(400).json({
                    message: "Topic names cannot be empty."
                });
            }

            // Find existing unit
            const existingUnit = await Unit.findOne({
                subjectId,
                userId: req.user.userId,
                unitNumber: Number(unit.unitNumber)
            });

            // Preserve progress of existing topics
            const topics = topicNames.map(name => {
                const oldTopic = existingUnit?.topics.find(
                    topic =>
                        topic.name.toLowerCase() === name.toLowerCase()
                );

                return {
                    name,
                    status: oldTopic?.status || "Not Started",
                    lastStudied: oldTopic?.lastStudied || null
                };
            });

            if (existingUnit) {
                // Update existing unit
                existingUnit.name = unit.name.trim();
                existingUnit.topics = topics;

                await existingUnit.save();
            } else {
                // Create new unit
                await Unit.create({
                    name: unit.name.trim(),
                    unitNumber: Number(unit.unitNumber),
                    subjectId,
                    userId: req.user.userId,
                    topics
                });
            }
        }

        res.status(200).json({
            message: "Syllabus saved successfully."
        });

    } catch (error) {
        console.error("Save syllabus error:", error);

        res.status(500).json({
            message: "Failed to save syllabus."
        });
    }
};

const updateTopicStatus = async (req, res) => {
    try {
        const { unitId, topicId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Not Started",
            "In Progress",
            "Completed",
            "Needs Revision"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid topic status."
            });
        }

        const unit = await Unit.findOne({
            _id: unitId,
            userId: req.user.userId
        });

        if (!unit) {
            return res.status(404).json({
                message: "Unit not found."
            });
        }

        const topic = unit.topics.id(topicId);

        if (!topic) {
            return res.status(404).json({
                message: "Topic not found."
            });
        }

        topic.status = status;
        topic.lastStudied =
            status === "In Progress" || status === "Completed"
                ? new Date()
                : topic.lastStudied;

        await unit.save();

        res.status(200).json({
            message: "Topic progress updated successfully.",
            topic
        });

    } catch (error) {
        console.error("Update topic status error:", error);

        res.status(500).json({
            message: "Failed to update topic progress."
        });
    }
};


// Export controller functions
module.exports = {
    createUnit,
    getUnits,
    updateUnit,
    deleteUnit,
    deleteSyllabus,
    previewSyllabus,
    saveSyllabus,
     updateTopicStatus
};
