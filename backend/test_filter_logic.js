
import { Project, User, Report } from './src/model/index.js';
import sequelize from './src/config/database.js';

async function testFilter() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Mimic the query in researcher.js
        const projects = await Project.findAll({
            // where: { researcher_id: ... } // Skip researcher_id to see all for test
            include: [
                {
                    model: User,
                    as: 'expert',
                    attributes: ['user_id', 'name', 'email']
                },
                {
                    model: Report,
                    as: 'Reports',
                    attributes: ['report_id', 'period', 'status', 'submitted_date']
                }
            ],
            order: [['created_at', 'DESC']]
        });

        console.log(`Initial Projects found: ${projects.length}`);

        const report_round = '3';
        
        const filteredProjects = projects.filter(project => {
            const reports = project.Reports || [];
            const isApproved = (period) => reports.some(r => r.period === String(period) && r.status === 'approved');

            let currentRound = '3';
            if (isApproved('3')) currentRound = '6';
            if (isApproved('3') && isApproved('6')) currentRound = '12';
            if (isApproved('3') && isApproved('6') && isApproved('12')) currentRound = 'final';
            
            console.log(`Project ${project.project_id}: Reports: ${reports.map(r=>r.period + ':' + r.status).join(', ')} -> Current Round: ${currentRound}`);

            return String(report_round) === currentRound;
        });

        console.log(`Filtered Projects (Round ${report_round}): ${filteredProjects.length}`);

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

testFilter();
