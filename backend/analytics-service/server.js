const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./utils/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5005;

app.use(express.json());
app.use(cors());

app.get('/analytics/fraud-rate', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE is_fraud = true) as fraud_count,
                ROUND(COUNT(*) FILTER (WHERE is_fraud = true)::numeric / COUNT(*)::numeric * 100, 2) as fraud_percentage
            FROM transactions
        `);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/analytics/trends', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                DATE_TRUNC('hour', timestamp) as time_bucket,
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE is_fraud = true) as fraud_count
            FROM transactions
            GROUP BY time_bucket
            ORDER BY time_bucket DESC
            LIMIT 24
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => console.log(`Analytics Service running on port ${PORT}`));
