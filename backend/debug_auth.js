const axios = require('axios');

async function testAuth() {
    const BASE_URL = 'http://localhost:5000';
    try {
        console.log('1. Registering...');
        const email = `debug_${Date.now()}@test.com`;
        await axios.post(`${BASE_URL}/auth/register`, {
            name: 'Debug User',
            email: email,
            password: 'password123'
        });

        console.log('2. Logging in...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: email,
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Token received:', token.substring(0, 10) + '...');

        console.log('3. Posting transaction...');
        const txRes = await axios.post(`${BASE_URL}/transactions`, {
            amount: 100,
            location: 'Debug',
            device_id: 'debug_device'
        }, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Success!', txRes.status, txRes.data);
    } catch (err) {
        console.error('Test Failed!');
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
            console.error('Headers:', err.response.headers);
        } else {
            console.error('Error:', err.message);
        }
    }
}

testAuth();
