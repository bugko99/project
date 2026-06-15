
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkData() {
    try {
        const dbPath = './src/config/database.js'; // Relative to this file
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;

        await sequelize.authenticate();
        console.log('Connection established.');

        const results = await sequelize.query("SELECT report_id, description, file_path FROM reports ORDER BY report_id DESC LIMIT 5", { type: sequelize.QueryTypes.SELECT });
        console.log('Latest Reports Data:', JSON.stringify(results, null, 2));
        
        try {
            const reviews = await sequelize.query("SELECT review_id, file_path FROM report_reviews ORDER BY review_id DESC LIMIT 5", { type: sequelize.QueryTypes.SELECT });
            console.log('Latest Reviews Data:', JSON.stringify(reviews, null, 2));
        } catch (e) {
            console.log('Error querying report_reviews:', e.message);
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

checkData();
