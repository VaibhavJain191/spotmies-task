const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    chunkIndex: {
        type: Number,
        required: true
    }
});

const documentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    fileType: {
        type: String,
        required: true,
        enum: ['pdf', 'txt']
    },
    filePath: {
        type: String,
        required: true
    },
    extractedText: {
        type: String,
        default: ''
    },
    chunks: [chunkSchema],
    status: {
        type: String,
        enum: ['processing', 'completed', 'failed'],
        default: 'processing'
    },
    fileSize: {
        type: Number,
        required: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Document', documentSchema);
