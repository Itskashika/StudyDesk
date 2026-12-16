
const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        noteType: {
            type: String,
            enum: ["written", "pdf"],
            default: "written"
        },

        content: {
            type: String,
            default: ""
        },

        fileName: {
            type: String,
            default: null
        },

        filePath: {
            type: String,
            default: null
        },

        tags: {
            type: [String],
            default: []
        },

        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        unitId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Unit",
            default: null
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

module.exports = mongoose.model("Note", noteSchema);
