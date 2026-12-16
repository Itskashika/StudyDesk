const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        questionText: {
            type: String,
            required: true,
            trim: true
        },

        questionNumber: {
            type: String,
            default: ""
        },

        unitId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Unit",
            default: null
        },

        marks: {
            type: Number,
            default: null
        },
        attempted: {
    type: Boolean,
    default: false
}
    },
    {
        timestamps: true
    }
);

const questionPaperSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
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
        },

        year: {
            type: Number,
            default: null
        },

        questions: {
            type: [questionSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "QuestionPaper",
    questionPaperSchema
);