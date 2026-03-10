const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');
const db = require('./utils/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5003;
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000/predict';
const ALERT_SERVICE_URL = process.env.ALERT_SERVICE_URL || 'http://localhost:5004/alerts';

app.use(express.json());

app.post('/fraud/check', async (req, res) => {
    try {
        const { transaction_id, user_id, amount, location, device_id, timestamp } = req.body;

        // 1. Feature Engineering (Advanced)
        
        // A. Frequency/Velocity
        const historyResult = await db.query(
            'SELECT COUNT(*) FROM transactions WHERE user_id = $1 AND timestamp > NOW() - INTERVAL \'1 hour\'',
            [user_id]
        );
        const transactions_last_hour = parseInt(historyResult.rows[0].count) + 1;

        // B. Amount Deviation (compared to user's rolling average)
        const avgResult = await db.query(
            'SELECT AVG(amount) FROM transactions WHERE user_id = $1',
            [user_id]
        );
        const user_avg = parseFloat(avgResult.rows[0].avg) || amount;
        const amount_deviation = amount / user_avg;

        // C. Location Distance (Simulated Distance calculation)
        // In real app, we'd use IP-Geo or last coordinates
        const location_distance = location.includes('Unknown') ? 500 : (Math.random() * 50);

        // D. Device Change
        const lastDeviceResult = await db.query(
            'SELECT device_id FROM transactions WHERE user_id = $1 ORDER BY timestamp DESC LIMIT 1',
            [user_id]
        );
        const device_change = (lastDeviceResult.rows.length > 0 && lastDeviceResult.rows[0].device_id !== device_id) ? 1 : 0;

        // E. Merchant Risk (Mocked)
        const merchant_risk = Math.random() * 0.5; // Demo baseline

        const hour = new Date(timestamp).getHours();

        // 2. Call ML Prediction Service
        const mlResponse = await axios.post(ML_SERVICE_URL, {
            amount,
            amount_deviation,
            transactions_last_hour,
            location_distance,
            device_change,
            merchant_risk,
            hour
        });

        const { fraud_probability, is_fraud, risk_level } = mlResponse.data;

        // 3. Trigger Alert if fraud detected
        if (is_fraud || fraud_probability > 0.6) {
            await axios.post(ALERT_SERVICE_URL, {
                transaction_id,
                risk_level,
                message: `XGBoost High Alert: Score ${fraud_probability} | Dev: ${amount_deviation.toFixed(2)}`
            }).catch(err => console.error('Alert Service Error:', err.message));
        }

        res.json({
            transaction_id,
            fraud_score: fraud_probability,
            is_fraud,
            risk_level
        });
    } catch (err) {
        console.error('Fraud Service Logic Error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

app.get('/health', (req, res) => res.json({ status: 'healthy' }));

app.listen(PORT, () => console.log(`Fraud Service running on port ${PORT}`));
