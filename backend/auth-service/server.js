const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth.routes');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(express.json());
app.use(cors());

// Routes
app.use('/auth', authRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'Auth Service is healthy' });
});

app.listen(PORT, () => {
    console.log(`Auth Service running on port ${PORT}`);
});
