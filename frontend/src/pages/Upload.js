import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { documentAPI } from '../services/api';

function Upload() {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) {
            return;
        }

        const allowedTypes = ['application/pdf', 'text/plain'];
        if (!allowedTypes.includes(selectedFile.type)) {
            setError('Only PDF and TXT files allowed');
            setFile(null);
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError('File must be less than 5MB');
            setFile(null);
            return;
        }

        setError('');
        setFile(selectedFile);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!file) {
            setError('Please select a file');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess('');

        try {
            await documentAPI.upload(file);
            setSuccess('File uploaded successfully');
            setFile(null);
            e.target.reset();

            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container">
                <div className="page-header">
                    <h2>Upload Document</h2>
                    <p>Upload PDF or TXT files (max 5MB)</p>
                </div>

                <div className="upload-form">
                    <div className="card">
                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="file-input-wrapper">
                                <label>Select File</label>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".pdf,.txt"
                                    className="file-input"
                                    disabled={uploading}
                                />
                                {file && (
                                    <p style={{ marginTop: '10px', color: '#666' }}>
                                        Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="btn"
                                disabled={!file || uploading}
                            >
                                {uploading ? 'Uploading...' : 'Upload Document'}
                            </button>
                        </form>

                        <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '5px' }}>
                            <h4 style={{ marginBottom: '10px' }}>Notes:</h4>
                            <ul style={{ paddingLeft: '20px', color: '#666' }}>
                                <li>Only PDF and TXT files supported</li>
                                <li>Maximum file size is 5MB</li>
                                <li>Document will be processed automatically</li>
                                <li>You can ask questions once processing completes</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Upload;
