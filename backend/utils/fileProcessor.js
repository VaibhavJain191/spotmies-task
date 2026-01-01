// extract text from pdf and txt files
const fs = require('fs').promises;
const pdfParse = require('pdf-parse');

async function extractTextFromPDF(filePath) {
    try {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdfParse(dataBuffer);
        return data.text;
    } catch (error) {
        console.error('Error extracting PDF text:', error);
        throw new Error('Failed to extract text from PDF');
    }
}

async function extractTextFromTXT(filePath) {
    try {
        const text = await fs.readFile(filePath, 'utf-8');
        return text;
    } catch (error) {
        console.error('Error reading TXT file:', error);
        throw new Error('Failed to read text file');
    }
}

async function extractText(filePath, fileType) {
    if (fileType === 'pdf') {
        return await extractTextFromPDF(filePath);
    } else if (fileType === 'txt') {
        return await extractTextFromTXT(filePath);
    } else {
        throw new Error('Unsupported file type');
    }
}

module.exports = {
    extractText,
    extractTextFromPDF,
    extractTextFromTXT
};
