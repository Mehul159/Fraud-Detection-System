const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    password: 'password',
    port: 5432,
});

async function init() {
    try {
        await client.connect();
        console.log("Connected to PostgreSQL");
        
        // 1. Create database
        try {
            await client.query('CREATE DATABASE fraud_detection_db');
            console.log("Database created");
        } catch (err) {
            console.log("Database already exists or error creating:", err.message);
        }
        
        await client.end();
        
        // 2. Connect to the new database
        const dbClient = new Client({
            user: 'postgres',
            host: 'localhost',
            password: 'password',
            database: 'fraud_detection_db',
            port: 5432,
        });
        
        await dbClient.connect();
        
        // 3. Apply schema
        const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        await dbClient.query(schema);
        console.log("Schema applied successfully");
        
        await dbClient.end();
    } catch (err) {
        console.error("Initialization failed:", err.message);
        process.exit(1);
    }
}

init();
