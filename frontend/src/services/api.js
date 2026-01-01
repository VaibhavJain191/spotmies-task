// api calls to backend
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL
});

// add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// auth functions
export const authAPI = {
    signup: async (name, email, password) => {
        const response = await api.post('/api/auth/signup', { name, email, password });
        return response.data;
    },

    login: async (email, password) => {
        const response = await api.post('/api/auth/login', { email, password });
        return response.data;
    }
};

// document functions
export const documentAPI = {
    getAll: async () => {
        const response = await api.get('/api/documents');
        return response.data;
    },

    upload: async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post('/api/documents/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/api/documents/${id}`);
        return response.data;
    }
};

// query functions
export const queryAPI = {
    ask: async (question) => {
        const response = await api.post('/api/queries/ask', { question });
        return response.data;
    },

    getHistory: async () => {
        const response = await api.get('/api/queries/history');
        return response.data;
    }
};

export default api;
