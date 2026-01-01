// split text into smaller chunks
function splitTextIntoChunks(text, chunkSize = 400) {
    const cleanText = text.replace(/\s+/g, ' ').trim();
    const chunks = [];
    let startIndex = 0;

    while (startIndex < cleanText.length) {
        let endIndex = startIndex + chunkSize;

        if (endIndex < cleanText.length) {
            // try to break at sentence
            const periodIndex = cleanText.lastIndexOf('. ', endIndex);
            if (periodIndex > startIndex) {
                endIndex = periodIndex + 1;
            } else {
                // or break at word
                const spaceIndex = cleanText.lastIndexOf(' ', endIndex);
                if (spaceIndex > startIndex) {
                    endIndex = spaceIndex;
                }
            }
        }

        const chunk = cleanText.substring(startIndex, endIndex).trim();
        if (chunk.length > 0) {
            chunks.push(chunk);
        }

        startIndex = endIndex;
    }

    return chunks;
}

module.exports = { splitTextIntoChunks };
