
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testModelSave() {
    try {
        const dbPath = './src/config/database.js';
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;
        
        // Import Report model
        // We need to import from index.js to get associations setup, 
        // OR import Report.js directly if we don't care about associations for this test.
        // Better to import Report.js and init it if needed, or index.js
        const { Report } = await import('./src/model/index.js');

        await sequelize.authenticate();
        console.log('Connection established.');

        console.log('Testing Report.create with description...');
        
        // Use dummy IDs. Make sure they exist or turn off constraints if needed?
        // SQLite usually enforces FK if enabled.
        // Assuming project_id=1 and researcher_id=1 exist or we catch error.
        
        try {
            const report = await Report.create({
                project_id: 1, // specific project
                researcher_id: 2, // arbitrary user
                period: '3',
                file_path: 'test/path.pdf',
                status: 'submitted',
                submitted_date: new Date(),
                budget_request: 5000,
                description: 'Test Description from Script'
            });
            console.log('Report created with ID:', report.report_id);
            console.log('Saved Description:', report.description);
            
            // Verify by reading back directly via SQL
            const result = await sequelize.query(
                `SELECT description FROM reports WHERE report_id = ${report.report_id}`, 
                { type: sequelize.QueryTypes.SELECT }
            );
            console.log('Verification from DB (SQL):', result[0]);
            
            if (result[0].description === 'Test Description from Script') {
                console.log('✅ PASS: Model saves description correctly.');
            } else {
                console.log('❌ FAIL: Description not saved.');
            }
            
            // Cleanup
            await report.destroy();
            
        } catch (e) {
            console.error('Create failed (might be FK constraint):', e.message);
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

testModelSave();
