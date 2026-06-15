
import { sequelize, User, Project, Report, ReportReview } from './src/model/index.js';

async function reproduceIssue() {
  try {
    console.log('=== Starting Reproduction Script ===');

    // 1. Setup Data
    // Find an expert
    const expert = await User.findOne({ where: { role: 'Expert' } });
    if (!expert) throw new Error('No expert found');
    console.log(`Using Expert: ${expert.name} (ID: ${expert.user_id})`);

    // Find a project
    const project = await Project.findOne();
    if (!project) throw new Error('No project found');
    console.log(`Using Project: ${project.project_name} (ID: ${project.project_id})`);

    // Create a dummy report in 'reviewing' status
    const report = await Report.create({
      project_id: project.project_id,
      researcher_id: project.researcher_id,
      period: '99', // Unique period to identify
      file_path: '/uploads/test.pdf',
      status: 'reviewing',
      submitted_date: new Date()
    });
    console.log(`Created Test Report: ID ${report.report_id}, Status: ${report.status}`);

    // 2. Simulate Expert Review (Logic from expert.js)
    console.log('--- Simulating Expert Review ---');
    const status = 'approved';
    const comment = 'Test Expert Comment';

    // Create review entry
    await ReportReview.create({
      report_id: report.report_id,
      expert_id: expert.user_id,
      comments: comment,
      recommendation: status === 'approved' ? 'continue' : 'revise',
      reviewed_at: new Date()
    });

    // Update report status (Logic from expert.js: keep as reviewing, update updated_at)
    report.changed('updated_at', true);
    await report.save();

    // 3. Verify Database State
    const updatedReport = await Report.findByPk(report.report_id);
    console.log(`Report Status After Review: ${updatedReport.status}`);
    
    const reviews = await ReportReview.findAll({ where: { report_id: report.report_id } });
    console.log(`Reviews Found: ${reviews.length}`);
    console.log(`Review Comment: ${reviews[0]?.comments}`);

    // 4. Simulate Admin API Query (Logic from reports.js)
    console.log('--- Simulating Admin API Query ---');
    const adminReports = await Report.findAll({
      where: { report_id: report.report_id },
      include: [
        {
          model: ReportReview,
          as: 'reviews',
          include: [{ model: User, as: 'expert', attributes: ['name'] }]
        }
      ]
    });

    const adminViewReport = adminReports[0];
    console.log(`Admin View - Status: ${adminViewReport.status}`);
    console.log(`Admin View - Reviews Count: ${adminViewReport.reviews ? adminViewReport.reviews.length : 0}`);
    
    if (adminViewReport.status === 'reviewing' && adminViewReport.reviews && adminViewReport.reviews.length > 0) {
      console.log('✅ SUCCESS: Report is in "reviewing" status AND has reviews. Admin should see "Waiting for Final Approval".');
    } else {
      console.log('❌ FAILURE: Report state is not correct for Admin verification.');
    }

    // Cleanup
    await ReportReview.destroy({ where: { report_id: report.report_id } });
    await report.destroy();
    console.log('Cleanup done.');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

reproduceIssue();
