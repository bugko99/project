
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Sequelize, DataTypes } from 'sequelize';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkReviewSchema() {
    try {
        console.log('Checking ReportReview Schema...');
        
        // Import database instance
        const dbPath = './src/config/database.js'; // Relative to this file
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        
        try {
            const tableInfo = await queryInterface.describeTable('report_reviews');
            // console.log('ReportReview Table Schema:', JSON.stringify(tableInfo, null, 2));
            
            if (tableInfo.file_path) {
                console.log('SUCCESS: "file_path" column EXISTS in "report_reviews" table.');
            } else {
                console.log('FAILURE: "file_path" column MISSING in "report_reviews" table.');
                
                // Try to add it if missing
                console.log('Attempting to add "file_path" column...');
                await queryInterface.addColumn('report_reviews', 'file_path', {
                    type: DataTypes.STRING,
                    allowNull: true
                });
                console.log('SUCCESS: Added "file_path" column to "report_reviews" table.');
            }
        } catch (err) {
            console.error("Error describing table report_reviews:", err);
        }

    } catch (error) {
        console.error('Unable to connect to the database or check schema:', error);
    }
}

checkReviewSchema();
