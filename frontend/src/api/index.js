import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const authApi = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
};

export const transactionApi = {
    getTransactions: (token) => api.get('/transactions', { headers: { Authorization: `Bearer ${token}` } }),
    createTransaction: (data, token) => api.post('/transactions', data, { headers: { Authorization: `Bearer ${token}` } }),
};

export const analyticsApi = {
    getFraudRate: () => api.get('/analytics/fraud-rate'),
    getTrends: () => api.get('/analytics/trends'),
};

export const alertApi = {
    getAlerts: () => api.get('/alerts'),
};

export default api;
