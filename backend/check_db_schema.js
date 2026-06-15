
const { Sequelize, DataTypes } = require('sequelize');
const config = require('./src/config/database.js'); // Adjust path if necessary. Using relative path from backend/

// Assuming database.js exports the sequelize instance as default or named export. 
// If it exports config, we might need to initialize Sequelize here.
// Let's try to import the instance first.

// Reading database.js to see how it exports
const fs = require('fs');
const content = fs.readFileSync('./src/config/database.js', 'utf8');
console.log('Database config content preview:');
console.log(content.substring(0, 200));

async function checkSchema() {
    // We will initialize sequelize based on common patterns if passing from file doesn't work easily in this script
    // But since we are in the same environment, let's try to use the existing setup.
    
    // For now, let's connect using credentials if they are visible, or try to load the module.
    // I'll try to load the module.
    
    try {
        // Need to use dynamic import for ES modules if the project is ESM
        // The project uses `import` syntax in the files I read, so it is ESM.
        console.log('Detected ESM project. Using dynamic import...');
        
        // Adjust path to absolute
        const dbPath = 'file:///' + process.cwd().replace(/\\/g, '/') + '/src/config/database.js';
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        const tableInfo = await queryInterface.describeTable('reports');
        console.log('Reports Table Schema:', JSON.stringify(tableInfo, null, 2));
        
        if (tableInfo.description) {
            console.log('SUCCESS: "description" column EXISTS in "reports" table.');
        } else {
            console.log('FAILURE: "description" column MISSING in "reports" table.');
        }

    } catch (error) {
        console.error('Unable to connect to the database or check schema:', error);
    }
}

checkSchema();
