
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Op } from 'sequelize';

// Helper to get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function debugChart() {
    try {
        const dbPath = './src/config/database.js';
        const dbModule = await import(dbPath);
        const sequelize = dbModule.default;
        
        // Import Models
        const { Project, Report, ReportReview, ProjectReview, User } = await import('./src/model/index.js');

        await sequelize.authenticate();
        console.log('Connection established.');
        
        // --- Simulate parameters ---
        // Assume Expert ID. In real app it comes from req.user
        // I need to find a valid expert ID from the DB
        const expertUser = await User.findOne({ where: { role: 'Expert' } });
        if (!expertUser) {
            console.log('No expert found in DB.');
            return;
        }
        const expertId = expertUser.user_id;
        console.log(`Using Expert ID: ${expertId} (${expertUser.name})`);
        
        const timeRange = '6';

        // --- Logic from API ---
        const endDate = new Date();
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - parseInt(timeRange) + 1);
        startDate.setDate(1); // Start of month

        console.log(`Date Range: ${startDate.toISOString()} to ${endDate.toISOString()}`);

        const [assignedProjects] = await sequelize.query(
            `SELECT project_id FROM project_reviews WHERE expert_id = :expertId`,
            { replacements: { expertId } }
        );
        const reviewProjectIds = assignedProjects.map(p => p.project_id);
     
        const directProjects = await Project.findAll({ where: { expert_id: expertId }, attributes: ['project_id'] });
        const directProjectIds = directProjects.map(p => p.project_id);
        const projectIds = [...new Set([...reviewProjectIds, ...directProjectIds])];

        console.log('Assigned Project IDs:', projectIds);

        if (projectIds.length === 0) {
            console.log('No projects assigned.');
            return;
        }

        const data = [];
        let current = new Date(startDate);

        const getMonthLabel = (date) => {
            return date.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' });
        };

        while (current <= endDate) {
            const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
            const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0, 23, 59, 59);
            
            console.log(`Checking Month: ${getMonthLabel(current)} (${monthStart.toISOString()} - ${monthEnd.toISOString()})`);

            // Count Reviewed
            const reviewedCount = await ReportReview.count({
                where: {
                    expert_id: expertId,
                    reviewed_at: { [Op.between]: [monthStart, monthEnd] }
                }
            });
            console.log(`  - Reviewed: ${reviewedCount}`);

            // Count Pending
            const submittedReports = await Report.findAll({
                where: {
                    project_id: { [Op.in]: projectIds },
                    status: { [Op.in]: ['submitted', 'reviewing'] },
                    submitted_date: { [Op.between]: [monthStart, monthEnd] }
                },
                include: [{
                    model: ReportReview,
                    as: 'reviews',
                    where: { expert_id: expertId },
                    required: false
                }]
            });
            
            // Log submitted reports for verification
            // console.log('  - Raw Submitted Reports:', submittedReports.map(r => ({id: r.report_id, date: r.submitted_date, reviews: r.reviews.length})));

            const pendingCount = submittedReports.filter(r => r.reviews.length === 0).length;
            console.log(`  - Pending: ${pendingCount}`);

            data.push({
                month: getMonthLabel(current),
                reviewed: reviewedCount,
                pending: pendingCount
            });

            current.setMonth(current.getMonth() + 1);
        }

        console.log('Final Chart Data:', data);

    } catch (error) {
        console.error('Error:', error);
    }
}

debugChart();
