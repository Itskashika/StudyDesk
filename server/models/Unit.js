
const mongoose = require("mongoose");

// Individual topic inside a unit
const topicSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: [
                "Not Started",
                "In Progress",
                "Completed",
                "Needs Revision"
            ],
            default: "Not Started"
        },

        lastStudied: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const unitSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        unitNumber: {
            type: Number,
            required: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        // Topics extracted from the syllabus
        topics: {
            type: [topicSchema],
            default: []
        },

        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate unit numbers within the same subject
unitSchema.index(
    { subjectId: 1, unitNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model("Unit", unitSchema);
