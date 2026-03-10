const express = require('express');
const dotenv = require('dotenv');
const db = require('./utils/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5004;

app.use(express.json());

app.post('/alerts', async (req, res) => {
    try {
        const { transaction_id, risk_level, message } = req.body;

        const result = await db.query(
            'INSERT INTO alerts (transaction_id, risk_level, message) VALUES ($1, $2, $3) RETURNING *',
            [transaction_id, risk_level, message]
        );

        console.log(`[ALERT] High risk transaction detected: ID ${transaction_id}, level ${risk_level}`);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/alerts', async (req, res) => {
    try {
        const result = await db.query('SELECT a.*, t.user_id, t.amount FROM alerts a JOIN transactions t ON a.transaction_id = t.id ORDER BY a.created_at DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => console.log(`Alert Service running on port ${PORT}`));
