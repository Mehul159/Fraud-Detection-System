const axios = require('axios');
const db = require('../utils/db');

// Reuse DB utility from shared or previous
const FRAUD_SERVICE_URL = process.env.FRAUD_SERVICE_URL || 'http://localhost:5003/fraud/check';

exports.createTransaction = async (req, res) => {
    try {
        const { amount, location, device_id } = req.body;
        const user_id = req.user.id;

        // 1. Save Transaction to DB
        const result = await db.query(
            'INSERT INTO transactions (user_id, amount, location, device_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [user_id, amount, location, device_id]
        );
        const transaction = result.rows[0];

        // 2. Call Fraud Detection Service (Async pattern simulation)
        // In a real system, this would be an event or a direct call depending on latency requirements
        try {
            const fraudResponse = await axios.post(FRAUD_SERVICE_URL, {
                transaction_id: transaction.id,
                user_id,
                amount,
                location,
                device_id,
                timestamp: transaction.timestamp
            });

            const { fraud_score, is_fraud } = fraudResponse.data;

            // 3. Update Transaction with fraud results
            await db.query(
                'UPDATE transactions SET fraud_score = $1, is_fraud = $2, status = $3 WHERE id = $4',
                [fraud_score, is_fraud, is_fraud ? 'flagged' : 'processed', transaction.id]
            );

            res.status(201).json({
                ...transaction,
                fraud_score,
                is_fraud,
                status: is_fraud ? 'flagged' : 'processed'
            });
        } catch (fraudErr) {
            console.error('Fraud Service Error:', fraudErr.message);
            // Fallback: transaction is processed but marked for later review
            res.status(201).json({ ...transaction, status: 'pending_review' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getTransactions = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM transactions WHERE user_id = $1 ORDER BY timestamp DESC', [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getTransactionById = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM transactions WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Transaction not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
