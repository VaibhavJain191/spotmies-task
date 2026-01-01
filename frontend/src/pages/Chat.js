import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { queryAPI } from '../services/api';

function Chat() {
    const [question, setQuestion] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!question.trim()) {
            return;
        }

        setLoading(true);
        setError('');

        const userMessage = {
            type: 'question',
            text: question,
            timestamp: new Date()
        };
        setMessages([...messages, userMessage]);

        try {
            const data = await queryAPI.ask(question);

            const aiMessage = {
                type: 'answer',
                text: data.answer,
                source: data.source,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);
            setQuestion('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to get answer');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="page-header">
                    <h2>Ask Questions</h2>
                    <p>Ask questions about your uploaded documents</p>
                </div>

                <div className="chat-container">
                    {error && <div className="error-message">{error}</div>}

                    <div className="messages-container">
                        {messages.length === 0 ? (
                            <div className="empty-state">
                                <h3>No messages yet</h3>
                                <p>Ask a question to get started</p>
                            </div>
                        ) : (
                            messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`message ${msg.type === 'question' ? 'message-question' : 'message-answer'}`}
                                >
                                    <div className="message-label">
                                        {msg.type === 'question' ? 'You asked:' : 'Answer:'}
                                    </div>
                                    <div className="message-text">{msg.text}</div>
                                    {msg.source && (
                                        <div className="message-source">
                                            <strong>Source:</strong> {msg.source.documentName}
                                            <br />
                                            <em>{msg.source.excerpt}</em>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                        {loading && (
                            <div className="loading">Getting answer...</div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="chat-input-container">
                            <input
                                type="text"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Type your question..."
                                className="chat-input"
                                disabled={loading}
                            />
                            <button
                                type="submit"
                                className="btn"
                                disabled={loading || !question.trim()}
                                style={{ width: 'auto', padding: '12px 30px' }}
                            >
                                {loading ? 'Asking...' : 'Ask'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Chat;
