import express from 'express';
import { User, Project, Report, ReportReview } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { Op } from 'sequelize';
import sequelize from '../src/config/database.js';

const router = express.Router();

// Get dashboard statistics (Admin only)
router.get('/stats', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { year, startDate, endDate, researcherId, expertId } = req.query;

    // Build where clauses for filtering
    const projectWhere = {};
    const reportWhere = {};

    if (year) {
      // Convert Buddhist Year to Gregorian Year if necessary (e.g. > 2400)
      const queryYear = parseInt(year);
      const gregorianYear = queryYear > 2400 ? queryYear - 543 : queryYear;
      
      const yearStart = new Date(`${gregorianYear}-01-01`);
      const yearEnd = new Date(`${gregorianYear}-12-31 23:59:59`);
      projectWhere.created_at = { [Op.between]: [yearStart, yearEnd] };
    }

    if (startDate && endDate) {
      projectWhere.created_at = { 
        [Op.between]: [new Date(startDate), new Date(endDate)] 
      };
    }

    if (researcherId) {
      projectWhere.researcher_id = researcherId;
    }

    if (expertId) {
      projectWhere.expert_id = expertId;
    }

    // Get total projects
    const totalProjects = await Project.count({ where: projectWhere });

    // Get approved projects
    const approvedProjects = await Project.count({
      where: { ...projectWhere, status: 'approved' }
    });

    // Get pending reports (submitted but not reviewed)
    const pendingReports = await Report.count({
      where: {
        ...reportWhere,
        status: { [Op.in]: ['submitted', 'reviewing'] }
      },
      include: [{
        model: Project,
        as: 'project',
        where: projectWhere,
        attributes: []
      }]
    });

    // Get evaluated reports (approved or rejected)
    const evaluatedReports = await Report.count({
      where: {
        ...reportWhere,
        status: { [Op.in]: ['approved', 'rejected'] }
      },
      include: [{
        model: Project,
        as: 'project',
        where: projectWhere,
        attributes: []
      }]
    });

    res.json({
      success: true,
      data: {
        totalProjects,
        approvedProjects,
        pendingReports,
        evaluatedReports
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ'
    });
  }
});

// Get report submission data for chart (Admin only)
router.get('/report-submissions', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { year } = req.query;
    let targetYear = year ? parseInt(year) : new Date().getFullYear();
    
    // Convert Buddhist Year to Gregorian Year if necessary
    if (targetYear > 2400) {
      targetYear = targetYear - 543;
    }

    const submissions = await Report.findAll({
      attributes: [
        [sequelize.fn('strftime', '%m', sequelize.col('submitted_date')), 'month'],
        [sequelize.fn('COUNT', sequelize.col('report_id')), 'count']
      ],
      where: {
        submitted_date: {
          [Op.between]: [
            new Date(`${targetYear}-01-01`),
            new Date(`${targetYear}-12-31 23:59:59`)
          ]
        }
      },
      group: [sequelize.fn('strftime', '%m', sequelize.col('submitted_date'))],
      order: [[sequelize.fn('strftime', '%m', sequelize.col('submitted_date')), 'ASC']],
      raw: true
    });

    // Fill in months with 0 submissions
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const found = submissions.find(s => parseInt(s.month) === month);
      return {
        month: month,
        count: found ? parseInt(found.count) : 0
      };
    });

    res.json({
      success: true,
      data: {
        year: targetYear,
        submissions: monthlyData
      }
    });
  } catch (error) {
    console.error('Get report submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการส่งรายงาน'
    });
  }
});

// Get project status distribution (Admin only)
router.get('/project-status', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { year, researcherId, expertId } = req.query;

    const where = {};

    if (year) {
      const queryYear = parseInt(year);
      const gregorianYear = queryYear > 2400 ? queryYear - 543 : queryYear;
      
      const yearStart = new Date(`${gregorianYear}-01-01`);
      const yearEnd = new Date(`${gregorianYear}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }

    if (researcherId) {
      where.researcher_id = researcherId;
    }

    if (expertId) {
      where.expert_id = expertId;
    }

    const statusData = await Project.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('project_id')), 'count']
      ],
      where,
      group: ['status'],
      raw: true
    });

    res.json({
      success: true,
      data: statusData
    });
  } catch (error) {
    console.error('Get project status error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถานะโครงการ'
    });
  }
});

// Get user summary (Admin only)
router.get('/user-summary', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    console.log('=== User Summary API Called ===');
    
    const userSummary = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('user_id')), 'count']
      ],
      where: {
        account_status: 'active'
      },
      group: ['role'],
      raw: true
    });

    console.log('User Summary Query Result:', userSummary);

    const summary = {
      Admin: 0,
      Expert: 0,
      Researcher: 0,
      Guest: 0
    };

    userSummary.forEach(item => {
      summary[item.role] = parseInt(item.count);
    });

    console.log('Final Summary:', summary);

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Get user summary error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้',
      error: error.message
    });
  }
});

// Get projects with details for table (Admin only)
router.get('/projects', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { year, researcherId, expertId, limit = 10, offset = 0 } = req.query;

    const where = {};

    if (year) {
      const queryYear = parseInt(year);
      const gregorianYear = queryYear > 2400 ? queryYear - 543 : queryYear;
      
      const yearStart = new Date(`${gregorianYear}-01-01`);
      const yearEnd = new Date(`${gregorianYear}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }

    if (researcherId) {
      where.researcher_id = researcherId;
    }

    if (expertId) {
      where.expert_id = expertId;
    }

    const projects = await Project.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'researcher',
          attributes: ['user_id', 'name', 'email']
        },
        {
          model: User,
          as: 'expert',
          attributes: ['user_id', 'name', 'email']
        },
        {
          model: Report,
          as: 'Reports',
          attributes: ['report_id', 'status', 'productivity', 'period']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']],
      distinct: true
    });

    // Add report count to each project
    const projectsWithCount = projects.rows.map(project => {
      const projectData = project.toJSON();
      projectData.reportCount = projectData.Reports ? projectData.Reports.length : 0;
      return projectData;
    });

    res.json({
      success: true,
      data: {
        projects: projectsWithCount,
        total: projects.count
      }
    });
  } catch (error) {
    console.error('Get dashboard projects error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโครงการ',
      error: error.message
    });
  }
});

// Get filter options (Admin only)
router.get('/filter-options', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    // Get available years from projects (using SQLite strftime function)
    const years = await Project.findAll({
      attributes: [
        [sequelize.fn('DISTINCT', sequelize.fn('strftime', '%Y', sequelize.col('created_at'))), 'year']
      ],
      order: [[sequelize.fn('strftime', '%Y', sequelize.col('created_at')), 'DESC']],
      raw: true
    });

    // Get researchers
    const researchers = await User.findAll({
      where: { role: 'Researcher', account_status: 'active' },
      attributes: ['user_id', 'name', 'email']
    });

    // Get experts
    const experts = await User.findAll({
      where: { role: 'Expert', account_status: 'active' },
      attributes: ['user_id', 'name', 'email']
    });

    res.json({
      success: true,
      data: {
        years: years.map(y => y.year).filter(y => y !== null),
        researchers,
        experts
      }
    });
  } catch (error) {
    console.error('Get filter options error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลตัวกรอง'
    });
  }
});

// Get guest stats (Public)
router.get('/guest-stats', async (req, res) => {
  try {
    const { year, fundingSource, fundingType } = req.query;
    const where = {};

    if (year && year !== 'all') {
       const queryYear = parseInt(year);
       const gregorianYear = queryYear > 2400 ? queryYear - 543 : queryYear;
       const yearStart = new Date(`${gregorianYear}-01-01`);
       const yearEnd = new Date(`${gregorianYear}-12-31 23:59:59`);
       where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }
    if (fundingSource && fundingSource !== 'all') {
      where.funding_source = fundingSource;
    }
    if (fundingType && fundingType !== 'all') {
      where.funding_type = fundingType;
    }

    // Summary Stats
    const totalProjects = await Project.count({ where });
    const ffProjects = await Project.count({ where: { ...where, funding_type: 'FF' } });
    const sfProjects = await Project.count({ where: { ...where, funding_type: 'SF' } });

    // Budget by Year
    const budgetByYearWhere = { ...where };
    delete budgetByYearWhere.created_at; 

    const budgetByYearData = await Project.findAll({
      where: budgetByYearWhere,
      attributes: [
        [sequelize.fn('strftime', '%Y', sequelize.col('created_at')), 'year'],
        [sequelize.fn('SUM', sequelize.col('budget')), 'budget']
      ],
      group: [sequelize.fn('strftime', '%Y', sequelize.col('created_at'))],
      order: [[sequelize.fn('strftime', '%Y', sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    const budgetByYear = budgetByYearData.map(item => ({
      year: (parseInt(item.year) + 543).toString(),
      budget: item.budget
    }));

    // Budget by Source
    const budgetBySourceData = await Project.findAll({
      where,
      attributes: [
        'funding_source',
        [sequelize.fn('SUM', sequelize.col('budget')), 'value']
      ],
      group: ['funding_source'],
      raw: true
    });
    
    const budgetBySource = budgetBySourceData.map(item => ({
      name: item.funding_source || 'Unknown',
      value: item.value
    }));

    res.json({
      success: true,
      data: {
        summaryStats: [
          { title: 'จำนวนโครงการทั้งหมด', value: totalProjects },
          { title: 'Fundamental Fund (FF)', value: ffProjects },
          { title: 'Strategic Fund (SF)', value: sfProjects }
        ],
        budgetByYear,
        budgetBySource
      }
    });

  } catch (error) {
    console.error('Get guest stats error:', error);
    res.status(500).json({ success: false, message: 'Error fetching guest stats' });
  }
});

// Get guest projects (Public)
router.get('/guest-projects', async (req, res) => {
  try {
    const { year, fundingSource, fundingType, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (year && year !== 'all') {
       const queryYear = parseInt(year);
       const gregorianYear = queryYear > 2400 ? queryYear - 543 : queryYear;
       const yearStart = new Date(`${gregorianYear}-01-01`);
       const yearEnd = new Date(`${gregorianYear}-12-31 23:59:59`);
       where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }
    if (fundingSource && fundingSource !== 'all') {
      where.funding_source = fundingSource;
    }
    if (fundingType && fundingType !== 'all') {
      where.funding_type = fundingType;
    }

    const { count, rows } = await Project.findAndCountAll({
      where,
      include: [
        { model: User, as: 'researcher', attributes: ['name'] }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    const projects = rows.map(p => ({
      id: p.project_id,
      title: p.project_name,
      researcher: p.researcher?.name || 'Unknown',
      department: 'N/A', 
      fundingSource: p.funding_source,
      year: (new Date(p.created_at).getFullYear() + 543).toString(),
      budget: p.budget,
      status: p.status
    }));

    res.json({
      success: true,
      data: {
        projects,
        totalPages: Math.ceil(count / limit),
        totalProjects: count
      }
    });

  } catch (error) {
    console.error('Get guest projects error:', error);
    res.status(500).json({ success: false, message: 'Error fetching guest projects' });
  }
});

export default router;
