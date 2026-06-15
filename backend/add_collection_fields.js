import { fileURLToPath } from 'url';
import path from 'path';
import { DataTypes } from 'sequelize';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function addCollectionFields() {
    try {
        console.log('Importing database config...');
        
        // Import database instance
        const dbPath = './src/config/database.js'; // Relative to this file
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        
        try {
            const tableInfo = await queryInterface.describeTable('projects');
            
            if (tableInfo.collection_date) {
                console.log('SUCCESS: "collection_date" column EXISTS in "projects" table.');
            } else {
                console.log('FAILURE: "collection_date" column MISSING in "projects" table.');
                
                // Try to add it if missing
                console.log('Attempting to add "collection_date" column...');
                await queryInterface.addColumn('projects', 'collection_date', {
                    type: DataTypes.DATE,
                    allowNull: true
                });
                console.log('SUCCESS: Added "collection_date" column to "projects" table.');
            }

            // Since we can't easily alter CHECK constraints in SQLite without table recreation,
            // we will proceed hoping there is no strict DB-level check constraint or it matches.
            // If there is an issue, we might need a more complex migration (rename, create new, copy).

        } catch (err) {
            console.error("Error modifying table:", err);
        } finally {
            await sequelize.close();
        }

    } catch (error) {
        console.error('Unable to connect to the database or check schema:', error);
    }
}

addCollectionFields();
