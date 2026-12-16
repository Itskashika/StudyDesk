
const mongoose = require("mongoose");

const rectangleSchema = new mongoose.Schema(
    {
        x: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },
        y: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },
        width: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        },
        height: {
            type: Number,
            required: true,
            min: 0,
            max: 1
        }
    },
    { _id: false }
);

const annotationSchema = new mongoose.Schema(
    {
        noteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Note",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        pageNumber: {
            type: Number,
            required: true,
            min: 1
        },

        type: {
            type: String,
            enum: ["highlight", "underline", "comment"],
            required: true
        },

        selectedText: {
            type: String,
            trim: true,
            default: ""
        },

        color: {
            type: String,
            default: "#ffeb3b",
            trim: true
        },

        comment: {
            type: String,
            trim: true,
            default: ""
        },

        rectangles: {
            type: [rectangleSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Validate annotation content
annotationSchema.pre("validate", function () {
    if (
        (this.type === "highlight" || this.type === "underline") &&
        !this.selectedText.trim()
    ) {
        this.invalidate(
            "selectedText",
            "Selected text is required for highlights and underlines"
        );
    }

    if (this.type === "comment" && !this.comment.trim()) {
        this.invalidate(
            "comment",
            "Comment text is required"
        );
    }
});

// Improve searches by PDF and page
annotationSchema.index({
    noteId: 1,
    userId: 1,
    pageNumber: 1
});

module.exports = mongoose.model("Annotation", annotationSchema);
