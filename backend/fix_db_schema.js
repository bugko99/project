
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Sequelize, DataTypes } from 'sequelize';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkSchema() {
    try {
        console.log('Detected ESM project. Importing database config...');
        
        // Import database instance
        const dbPath = './src/config/database.js'; // Relative to this file
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        
        try {
            const tableInfo = await queryInterface.describeTable('reports');
            // console.log('Reports Table Schema:', JSON.stringify(tableInfo, null, 2));
            
            if (tableInfo.description) {
                console.log('SUCCESS: "description" column EXISTS in "reports" table.');
            } else {
                console.log('FAILURE: "description" column MISSING in "reports" table.');
                
                // Try to add it if missing
                console.log('Attempting to add "description" column...');
                await queryInterface.addColumn('reports', 'description', {
                    type: DataTypes.TEXT,
                    allowNull: true
                });
                console.log('SUCCESS: Added "description" column to "reports" table.');
            }
        } catch (err) {
            console.error("Error describing table:", err);
        }

    } catch (error) {
        console.error('Unable to connect to the database or check schema:', error);
    }
}

checkSchema();
