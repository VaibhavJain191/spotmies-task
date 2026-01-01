const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Document = require('../models/Document');
const QueryHistory = require('../models/QueryHistory');
const authMiddleware = require('../middleware/auth');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ask question about documents
router.post('/ask', authMiddleware, async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || question.trim().length === 0) {
            return res.status(400).json({ error: 'Please provide a question' });
        }

        const documents = await Document.find({
            userId: req.userId,
            status: 'completed'
        });

        if (documents.length === 0) {
            return res.status(400).json({
                error: 'No documents found. Upload documents first.'
            });
        }

        // combine all document text
        let contextText = '';
        let documentReferences = [];

        documents.forEach(doc => {
            contextText += `\n\n--- Document: ${doc.filename} ---\n`;
            contextText += doc.extractedText;

            documentReferences.push({
                id: doc._id,
                name: doc.filename
            });
        });

        // prepare prompt for AI
        const prompt = `You are a helpful assistant that answers questions based ONLY on the provided documents. 
If the answer is not in the documents, say "I couldn't find the answer in your uploaded documents."
Always mention which document you found the information in.
Be concise and accurate.

Documents:
${contextText}

Question: ${question}

Answer:`;

        let answer = '';

        // try gemini api first
        try {
            const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            answer = response.text();
        } catch (apiError) {
            console.error('Gemini API error:', apiError.message);

            // fallback to keyword search
            const questionLower = question.toLowerCase();
            const sentences = contextText.split(/[.!?]+/).filter(s => s.trim().length > 20);
            const relevantSentences = sentences.filter(sentence => {
                const words = questionLower.split(' ').filter(w => w.length > 3);
                return words.some(word => sentence.toLowerCase().includes(word));
            });

            if (relevantSentences.length > 0) {
                answer = `Based on the documents: ${relevantSentences.slice(0, 2).join('. ')}.`;
            } else {
                answer = "I couldn't find a specific answer in your uploaded documents.";
            }
        }

        // find which document is relevant
        let relevantDoc = null;
        let sourceExcerpt = '';

        for (const doc of documents) {
            if (answer.toLowerCase().includes(doc.filename.toLowerCase())) {
                relevantDoc = doc;
                break;
            }
        }

        if (!relevantDoc && documents.length > 0) {
            relevantDoc = documents[0];
        }

        // get relevant excerpt from document
        if (relevantDoc) {
            const answerWords = answer.toLowerCase().split(' ').filter(w => w.length > 4);
            const sentences = relevantDoc.extractedText.split(/[.!?]+/).filter(s => s.trim().length > 20);

            let bestMatch = sentences[0] || '';
            let maxMatches = 0;

            // find sentence with most matching words
            for (const sentence of sentences.slice(0, 30)) {
                const sentenceLower = sentence.toLowerCase();
                const matches = answerWords.filter(word => sentenceLower.includes(word)).length;
                if (matches > maxMatches) {
                    maxMatches = matches;
                    bestMatch = sentence;
                }
            }

            sourceExcerpt = bestMatch.trim().substring(0, 250);
            if (sourceExcerpt.length === 250) {
                sourceExcerpt += '...';
            }
        }

        // save to history
        const queryHistory = new QueryHistory({
            userId: req.userId,
            question,
            answer,
            documentId: relevantDoc ? relevantDoc._id : null,
            documentName: relevantDoc ? relevantDoc.filename : null,
            sourceExcerpt
        });

        await queryHistory.save();

        res.json({
            message: 'Question answered',
            question,
            answer,
            source: {
                documentName: relevantDoc ? relevantDoc.filename : 'Multiple documents',
                excerpt: sourceExcerpt
            }
        });

    } catch (error) {
        console.error('Query error:', error);
        res.status(500).json({ error: 'Error processing question' });
    }
});

// get query history
router.get('/history', authMiddleware, async (req, res) => {
    try {
        const queries = await QueryHistory.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            message: 'History retrieved',
            count: queries.length,
            queries
        });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Error fetching history' });
    }
});

module.exports = router;
