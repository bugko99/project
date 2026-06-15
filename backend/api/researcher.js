import express from 'express';
import { Project, User, Report } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { Op } from 'sequelize';
import sequelize from '../src/config/database.js';

const router = express.Router();

// Get researcher dashboard statistics
router.get('/stats', verifyToken, checkRole('Researcher'), async (req, res) => {
  try {
    const { year, funding_type, status } = req.query;
    const researcher_id = req.user.user_id;

    // Build where clause
    const where = { researcher_id };

    if (year) {
      const yearStart = new Date(`${year}-01-01`);
      const yearEnd = new Date(`${year}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }

    if (funding_type) {
      where.funding_type = funding_type;
    }

    if (status) {
      where.status = status;
    }

    // Get total projects
    const totalProjects = await Project.count({ where: { researcher_id } });

    // Get status counts
    const approvedProjects = await Project.count({
      where: { ...where, status: 'approved' }
    });

    const pendingProjects = await Project.count({
      where: { ...where, status: 'pending' }
    });

    const rejectedProjects = await Project.count({
      where: { ...where, status: 'rejected' }
    });

    // Get total reports
    const totalReports = await Report.count({
      where: { researcher_id }
    });

    res.json({
      success: true,
      data: {
        totalProjects,
        totalReports,
        approvedProjects,
        pendingProjects,
        rejectedProjects
      }
    });
  } catch (error) {
    console.error('Get researcher stats error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ'
    });
  }
});

// Get project status distribution for pie chart
router.get('/project-status', verifyToken, checkRole('Researcher'), async (req, res) => {
  try {
    const { year, report_round } = req.query;
    const researcher_id = req.user.user_id;

    const where = { researcher_id };

    if (year) {
      const yearStart = new Date(`${year}-01-01`);
      const yearEnd = new Date(`${year}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [yearStart, yearEnd] };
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

// Get projects with timeline
router.get('/with-timeline', verifyToken, checkRole('Researcher'), async (req, res) => {
  try {
    const { year, funding_type, status, reportRound } = req.query;
    console.log('API Request /with-timeline:', { query: req.query, userId: req.user.user_id });
    
    const researcher_id = req.user.user_id;

    const where = { researcher_id };

    if (year) {
      const yearStart = new Date(`${year}-01-01`);
      const yearEnd = new Date(`${year}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [yearStart, yearEnd] };
    }

    if (funding_type) {
      where.funding_type = funding_type;
    }

    if (status) {
      where.status = status;
    }

    const projects = await Project.findAll({
      where,
      include: [
        {
          model: User,
          as: 'expert',
          attributes: ['user_id', 'name', 'email']
        },
        {
          model: User,
          as: 'reviewers',
          attributes: ['user_id', 'name', 'email'],
          through: { attributes: [] }
        },
        {
          model: Report,
          as: 'Reports',
          attributes: ['report_id', 'period', 'status', 'submitted_date']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Filter by report round if specified
    let filteredProjects = projects;
    if (reportRound) {
      console.log(`Filtering by reportRound: [${reportRound}] Type: ${typeof reportRound}`);
      filteredProjects = projects.filter(project => {
        const reports = project.Reports || [];
        
        // Debug reports for this project
        // console.log(`Project ${project.project_id} Reports:`, reports.map(r => `${r.period}:${r.status}`));

        const isApproved = (period) => {
             // Case-insensitive check for status just in case
             return reports.some(r => r.period === String(period) && r.status.toLowerCase() === 'approved');
        };

        let currentRound = '3';
        if (isApproved('3')) currentRound = '6';
        if (isApproved('3') && isApproved('6')) currentRound = '12';
        if (isApproved('3') && isApproved('6') && isApproved('12')) currentRound = 'final';
        
        const isMatch = String(reportRound) === currentRound;
        if (!isMatch) {
             console.log(`[FILTERED OUT] Project ${project.project_id}: CurrentRound=${currentRound} != Requested=${reportRound}. Reports: ${reports.map(r => `${r.period}:${r.status}`).join(', ')}`);
        }
        return isMatch;
      });
      console.log(`Filtered count: ${filteredProjects.length}`);
    }

    // Transform data to include timeline
    const projectsWithTimeline = filteredProjects.map(project => {
      const projectData = project.toJSON();
      
      // Create timeline based on reports
      const timeline = {
        '3': projectData.Reports?.find(r => r.period === '3')?.status || 'upcoming',
        '6': projectData.Reports?.find(r => r.period === '6')?.status || 'upcoming',
        '12': projectData.Reports?.find(r => r.period === '12')?.status || 'upcoming',
        'final': projectData.Reports?.find(r => r.period === 'final')?.status || 'upcoming'
      };

      // Find the latest report submitted_date for sorting
      const latestReportDate = projectData.Reports
        ?.map(r => r.submitted_date)
        .filter(Boolean)
        .sort((a, b) => new Date(b) - new Date(a))[0] || null;

      return {
        ...projectData,
        timeline,
        reportCount: projectData.Reports?.length || 0,
        latestReportDate
      };
    });

    // Sort: by status priority first, then by updated_at (most recently changed)
    const statusPriority = {
      waiting_for_collection: 0,
      in_progress: 1,
      pending: 2,
      approved: 3,
      rejected: 4,
      completed: 5,
      collected: 6,
    };
    projectsWithTimeline.sort((a, b) => {
      const pa = statusPriority[a.status] ?? 99;
      const pb = statusPriority[b.status] ?? 99;
      if (pa !== pb) return pa - pb;
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

    res.json({
      success: true,
      data: projectsWithTimeline
    });
  } catch (error) {
    console.error('Get projects with timeline error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโครงการ'
    });
  }
});

// Get filter options
router.get('/filter-options', verifyToken, checkRole('Researcher'), async (req, res) => {
  try {
    const researcher_id = req.user.user_id;

    // Get available years (using SQLite strftime function)
    const years = await Project.findAll({
      attributes: [
        [sequelize.fn('DISTINCT', sequelize.fn('strftime', '%Y', sequelize.col('created_at'))), 'year']
      ],
      where: { researcher_id },
      order: [[sequelize.fn('strftime', '%Y', sequelize.col('created_at')), 'DESC']],
      raw: true
    });

    res.json({
      success: true,
      data: {
        years: years.map(y => y.year).filter(y => y !== null),
        fundingTypes: ['SF', 'FF'],
        statuses: ['pending', 'approved', 'rejected', 'in_progress', 'completed'],
        reportRounds: ['3', '6', '12', 'final']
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

export default router;
