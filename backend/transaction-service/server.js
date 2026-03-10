const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const transactionRoutes = require('./routes/transaction.routes');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5002;

app.use(express.json());
app.use(cors());

app.use('/transactions', transactionRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'Transaction Service is healthy' });
});

app.listen(PORT, () => {
    console.log(`Transaction Service running on port ${PORT}`);
});
