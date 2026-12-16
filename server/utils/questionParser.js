
const parseQuestions = (text) => {
    if (!text || typeof text !== "string") {
        throw new Error("Please provide question paper text.");
    }

    const normalizedText = text
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .trim();

    if (!normalizedText) {
        throw new Error("Question paper text cannot be empty.");
    }

    // Detect question numbers such as:
    // Q1. / Q.1 / Question 1 / 1. / 1)
    const questionRegex =
        /(?:^|\n)\s*(?:(?:Q(?:uestion)?\.?\s*)?(\d{1,2})\s*[.)\]:-])\s*/gi;

    const matches = [...normalizedText.matchAll(questionRegex)];

    if (matches.length === 0) {
        throw new Error(
            "No numbered questions found. Please use formats like Q1., Q2. or 1., 2."
        );
    }

    const questions = [];

    matches.forEach((match, index) => {
        const start = match.index + match[0].length;

        const end = index + 1 < matches.length
            ? matches[index + 1].index
            : normalizedText.length;

        const questionText = normalizedText
            .slice(start, end)
            .trim();

        if (questionText) {
            questions.push({
                questionNumber: match[1],
                questionText,
                unitId: null,
                marks: null
            });
        }
    });

    if (questions.length === 0) {
        throw new Error("No valid questions could be extracted.");
    }

    return questions;
};

module.exports = parseQuestions;
