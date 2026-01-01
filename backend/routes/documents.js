const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const Document = require('../models/Document');
const authMiddleware = require('../middleware/auth');
const { extractText } = require('../utils/fileProcessor');
const { splitTextIntoChunks } = require('../utils/textChunker');

// setup multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and TXT files allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    }
});

// get all documents
router.get('/', authMiddleware, async (req, res) => {
    try {
        const documents = await Document.find({ userId: req.userId })
            .sort({ uploadedAt: -1 })
            .select('-extractedText -chunks');

        res.json({
            message: 'Documents retrieved',
            count: documents.length,
            documents
        });
    } catch (error) {
        console.error('Error fetching documents:', error);
        res.status(500).json({ error: 'Error fetching documents' });
    }
});

// upload new document
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const filename = req.file.originalname;
        const fileSize = req.file.size;
        const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'txt';

        const document = new Document({
            userId: req.userId,
            filename,
            fileType,
            filePath,
            extractedText: '',
            chunks: [],
            status: 'processing',
            fileSize
        });

        await document.save();

        // process file in background
        processDocument(document._id, filePath, fileType);

        res.status(201).json({
            message: 'File uploaded, processing...',
            document: {
                id: document._id,
                filename: document.filename,
                fileType: document.fileType,
                status: document.status,
                uploadedAt: document.uploadedAt
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message || 'Upload failed' });
    }
});

// process document after upload
async function processDocument(documentId, filePath, fileType) {
    try {
        const extractedText = await extractText(filePath, fileType);
        const textChunks = splitTextIntoChunks(extractedText, 400);

        const chunks = textChunks.map((text, index) => ({
            text,
            chunkIndex: index
        }));

        await Document.findByIdAndUpdate(documentId, {
            extractedText,
            chunks,
            status: 'completed'
        });

        console.log(`Document ${documentId} processed`);
    } catch (error) {
        console.error(`Error processing document ${documentId}:`, error);

        await Document.findByIdAndUpdate(documentId, {
            status: 'failed'
        });
    }
}

// delete document
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const documentId = req.params.id;

        const document = await Document.findOne({
            _id: documentId,
            userId: req.userId
        });

        if (!document) {
            return res.status(404).json({ error: 'Document not found' });
        }

        // delete file from disk
        try {
            await fs.unlink(document.filePath);
        } catch (err) {
            console.error('Error deleting file:', err);
        }

        await Document.findByIdAndDelete(documentId);

        res.json({ message: 'Document deleted' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Error deleting document' });
    }
});

module.exports = router;
