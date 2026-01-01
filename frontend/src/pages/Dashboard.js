import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { documentAPI } from '../services/api';

function Dashboard() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            setLoading(true);
            const data = await documentAPI.getAll();
            setDocuments(data.documents);
        } catch (err) {
            setError('Failed to load documents');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this document?')) {
            return;
        }

        try {
            await documentAPI.delete(id);
            loadDocuments();
        } catch (err) {
            alert('Failed to delete document');
            console.error(err);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="page-header">
                    <h2>My Documents</h2>
                    <p>View and manage your uploaded documents</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading">Loading...</div>
                ) : documents.length === 0 ? (
                    <div className="empty-state">
                        <h3>No documents yet</h3>
                        <p>Upload your first document to get started</p>
                    </div>
                ) : (
                    <div className="document-list">
                        {documents.map((doc) => (
                            <div key={doc._id} className="document-item">
                                <div className="document-info">
                                    <h4>{doc.filename}</h4>
                                    <p>
                                        {doc.fileType.toUpperCase()} • {formatFileSize(doc.fileSize)} •
                                        Uploaded {formatDate(doc.uploadedAt)}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <span className={`status-badge status-${doc.status}`}>
                                        {doc.status}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(doc._id)}
                                        className="btn btn-danger"
                                        style={{ width: 'auto', padding: '8px 16px' }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
