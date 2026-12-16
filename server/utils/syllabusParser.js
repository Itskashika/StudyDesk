
const parseSyllabus = (text) => {
    if (!text || typeof text !== "string") {
        throw new Error("Please provide syllabus text.");
    }

    // Convert pasted line separators into normal new lines.
    const normalizedText = text
        .replace(/\\\s*/g, "\n")
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .replace(/[ \t]+/g, " ")
        .trim();

    // Find headings such as "Unit 1", "UNIT-2", or "Unit 3:"
    const unitRegex = /\bUnit\s*[-:]?\s*(\d+)\b/gi;
    const matches = [...normalizedText.matchAll(unitRegex)];

    if (matches.length === 0) {
        throw new Error(
            'No unit headings found. Please include headings like "Unit 1", "Unit 2", etc.'
        );
    }

    const units = [];

    matches.forEach((match, index) => {
        const unitNumber = Number(match[1]);

        const start = match.index + match[0].length;
        const end = index + 1 < matches.length
            ? matches[index + 1].index
            : normalizedText.length;

        const unitContent = normalizedText.slice(start, end).trim();

        // Remove the duration, for example "9 hours", from the unit title.
        const durationMatch = unitContent.match(/\b\d+(?:\.\d+)?\s*hours?\b/i);

        let name = "";
        let topicContent = unitContent;

        if (durationMatch) {
            name = unitContent.slice(0, durationMatch.index).trim();
            topicContent = unitContent
                .slice(durationMatch.index + durationMatch[0].length)
                .trim();
        } else {
            // If duration is missing, use the first line as the unit title.
            const firstLine = unitContent.split("\n")[0];
            name = firstLine.trim();
            topicContent = unitContent.slice(firstLine.length).trim();
        }

        // Remove punctuation around the unit title.
        name = name.replace(/^[:\-–—\s]+|[:\-–—\s]+$/g, "");

        // Split topics using semicolons or separate lines.
        const topics = topicContent
            .split(/[;\n]+/)
            .map((topic) => topic
                .replace(/^[\s,•\-–—]+/, "")
                .replace(/[\s,]+$/, "")
                .trim()
            )
            .filter(Boolean)
            .map((topic) => ({ name: topic }));

        if (!name) {
            name = `Unit ${unitNumber}`;
        }

        units.push({
            unitNumber,
            name,
            topics
        });
    });

    return units;
};

module.exports = parseSyllabus;
