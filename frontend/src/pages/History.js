import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { queryAPI } from '../services/api';

function History() {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            setLoading(true);
            const data = await queryAPI.getHistory();
            setQueries(data.queries);
        } catch (err) {
            setError('Failed to load history');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="page-header">
                    <h2>Query History</h2>
                    <p>View all your previous questions and answers</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading">Loading...</div>
                ) : queries.length === 0 ? (
                    <div className="empty-state">
                        <h3>No queries yet</h3>
                        <p>Your question history will appear here</p>
                    </div>
                ) : (
                    <div className="history-list">
                        {queries.map((query) => (
                            <div key={query._id} className="history-item">
                                <div className="history-question">
                                    Q: {query.question}
                                </div>
                                <div className="history-answer">
                                    A: {query.answer}
                                </div>
                                {query.sourceExcerpt && (
                                    <div style={{
                                        marginTop: '10px',
                                        padding: '10px',
                                        background: '#f8f9fa',
                                        borderRadius: '5px',
                                        fontSize: '14px'
                                    }}>
                                        <strong>Source:</strong> {query.documentName}
                                        <br />
                                        <em style={{ color: '#666' }}>{query.sourceExcerpt}</em>
                                    </div>
                                )}
                                <div className="history-meta">
                                    Asked on {formatDate(query.createdAt)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default History;
