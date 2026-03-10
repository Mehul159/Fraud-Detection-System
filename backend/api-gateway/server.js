const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Service Routes
const services = {
    auth: 'http://localhost:5001',
    transaction: 'http://localhost:5002',
    fraud: 'http://localhost:5003',
    alert: 'http://localhost:5004',
    analytics: 'http://localhost:5005'
};

// Proxy setup
app.use('/auth', createProxyMiddleware({ target: services.auth, changeOrigin: true }));
app.use('/transactions', createProxyMiddleware({ target: services.transaction, changeOrigin: true }));
app.use('/alerts', createProxyMiddleware({ target: services.alert, changeOrigin: true }));
app.use('/analytics', createProxyMiddleware({ target: services.analytics, changeOrigin: true }));

app.get('/health', (req, res) => res.json({ status: 'API Gateway is healthy' }));

app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
