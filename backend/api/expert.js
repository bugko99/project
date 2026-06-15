import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Project, Report, ReportReview, User } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { createNotification } from '../utils/notificationHelper.js';
import { Op } from 'sequelize';
import sequelize from '../src/config/database.js';

const router = express.Router();

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/reviews';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `review-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

// Get expert dashboard statistics
router.get('/stats', verifyToken, checkRole('Expert'), async (req, res) => {
  try {
    const expertId = req.user.user_id;

    // Find projects assigned to this expert
    // Expert can be assigned directly (expert_id) or via ProjectReview (reviewers)
    // But for now, let's assume expert_id is the main assignment or we check both.
    // The current Project model has expert_id.
    // But ProjectReview is also used for multiple experts.
    
    // Let's check projects where expert_id is this user OR expert is in reviewers
    // For simplicity and matching current logic, let's stick to expert_id first, 
    // but if the system uses ProjectReview for assignment, we need to change this.
    
    // Based on ProjectAdmin, it assigns to ProjectReview table.
    // So we should query ProjectReview to get project IDs.
    
    // Get project IDs from ProjectReview
    const [assignedProjects] = await sequelize.query(
      `SELECT project_id FROM project_reviews WHERE expert_id = :expertId`,
      { replacements: { expertId } }
    );
    
    const reviewProjectIds = assignedProjects.map(p => p.project_id);
    
    // Also get projects where expert_id is directly set (legacy or single expert)
    const directProjects = await Project.findAll({
      where: { expert_id: expertId },
      attributes: ['project_id']
    });
    const directProjectIds = directProjects.map(p => p.project_id);
    
    // Combine unique IDs
    const projectIds = [...new Set([...reviewProjectIds, ...directProjectIds])];

    if (projectIds.length === 0) {
      return res.json({
        success: true,
        data: {
          totalReports: 0,
          pendingReview: 0,
          reviewed: 0,
          averageScore: 0
        }
      });
    }

    // Total Reports (only reports that have been sent for expert review)
    const totalReports = await Report.count({
      where: { 
        project_id: { [Op.in]: projectIds },
        status: { [Op.in]: ['reviewing', 'expert_approved', 'approved', 'rejected'] }
      }
    });

    // Pending Review (only 'reviewing' - reports admin has sent for expert review)
    const pendingReview = await Report.count({
      where: { 
        project_id: { [Op.in]: projectIds },
        status: 'reviewing'
      }
    });

    // Reviewed (expert has already reviewed)
    const reviewed = await Report.count({
      where: { 
        project_id: { [Op.in]: projectIds },
        status: { [Op.in]: ['expert_approved', 'approved', 'rejected'] }
      }
    });

    // Average Score (Mock for now as there is no score field)
    const averageScore = 0;

    res.json({
      success: true,
      data: {
        totalReports,
        pendingReview,
        reviewed,
        averageScore
      }
    });

  } catch (error) {
    console.error('Get expert stats error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ'
    });
  }
});

// Get review chart data (Reviewed vs Pending)
router.get('/score-chart', verifyToken, checkRole('Expert'), async (req, res) => {
  try {
    const expertId = req.user.user_id;
    const { timeRange, year } = req.query; 

    // Calculate dates
    let endDate = new Date();
    let startDate = new Date();

    if (year) {
        const ceYear = parseInt(year) - 543;
        startDate = new Date(ceYear, 0, 1); // Jan 1
        endDate = new Date(ceYear, 11, 31, 23, 59, 59); // Dec 31
    } else {
        const range = parseInt(timeRange) || 6; // Default 6 months if timeRange is missing or 0
        startDate.setMonth(startDate.getMonth() - range + 1);
        startDate.setDate(1); // Start of month
    }

    // Get assigned projects
    const [assignedProjects] = await sequelize.query(
      `SELECT project_id FROM project_reviews WHERE expert_id = :expertId`,
      { replacements: { expertId } }
    );
    const reviewProjectIds = assignedProjects.map(p => p.project_id);
    
    const directProjects = await Project.findAll({ where: { expert_id: expertId }, attributes: ['project_id'] });
    const directProjectIds = directProjects.map(p => p.project_id);
    const projectIds = [...new Set([...reviewProjectIds, ...directProjectIds])];

    // Prepare labels
    const data = [];
    let current = new Date(startDate);
    
    // Helper to format month
    const getMonthLabel = (date) => {
      return date.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' });
    };

    while (current <= endDate) {
        const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
        const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0, 23, 59, 59);
        
        // Count Reviewed (based on ReportReview reviewed_at)
        const reviewedCount = await ReportReview.count({
            where: {
                expert_id: expertId,
                reviewed_at: { [Op.between]: [monthStart, monthEnd] }
            }
        });

        let pendingCount = 0;
        
        if (projectIds.length > 0) {
            // Count Pending (based on Report submitted_date that is NOT reviewed by this expert yet)
            // Find reports submitted in this month for assigned projects
            const submittedReports = await Report.findAll({
                where: {
                    project_id: { [Op.in]: projectIds },
                    status: 'reviewing',
                    submitted_date: { [Op.between]: [monthStart, monthEnd] }
                },
                include: [{
                    model: ReportReview,
                    as: 'reviews',
                    where: { expert_id: expertId },
                    required: false
                }]
            });

            // Filter those that have NO review from this expert
            pendingCount = submittedReports.filter(r => r.reviews.length === 0).length;
        }

        data.push({
            month: getMonthLabel(current),
            reviewed: reviewedCount,
            pending: pendingCount
        });

        current.setMonth(current.getMonth() + 1);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get score chart error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลกราฟ'
    });
  }
});

// Get review history
router.get('/review-history', verifyToken, checkRole('Expert'), async (req, res) => {
  try {
    const expertId = req.user.user_id;

    const reviews = await ReportReview.findAll({
      where: { expert_id: expertId },
      include: [{
        model: Report,
        as: 'report',
        include: [{
          model: Project,
          as: 'project',
          attributes: ['project_name']
        }]
      }],
      order: [['reviewed_at', 'DESC']],
      limit: 5
    });

    const history = reviews.map(review => ({
      id: review.review_id,
      projectName: review.report?.project?.project_name || 'Unknown Project',
      date: review.reviewed_at
    }));

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get review history error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงประวัติการตรวจ'
    });
  }
});

// Get projects for expert table
router.get('/projects', verifyToken, checkRole('Expert'), async (req, res) => {
  try {
    const expertId = req.user.user_id;
    const { status, timeRange, year, search } = req.query;

    // Get project IDs assigned to expert (via ProjectReview or direct expert_id)
    const [assignedProjects] = await sequelize.query(
      `SELECT project_id FROM project_reviews WHERE expert_id = :expertId`,
      { replacements: { expertId } }
    );
    const reviewProjectIds = assignedProjects.map(p => p.project_id);
    
    // Also get projects where expert_id is directly set
    const directProjects = await Project.findAll({
      where: { expert_id: expertId },
      attributes: ['project_id']
    });
    const directProjectIds = directProjects.map(p => p.project_id);
    
    const allProjectIds = [...new Set([...reviewProjectIds, ...directProjectIds])];

    const where = { 
      project_id: { [Op.in]: allProjectIds }
    };

    if (year) {
      const ceYear = parseInt(year) - 543;
      const startDate = new Date(`${ceYear}-01-01`);
      const endDate = new Date(`${ceYear}-12-31 23:59:59`);
      where.created_at = { [Op.between]: [startDate, endDate] };
    }

    if (search) {
      where.project_name = { [Op.like]: `%${search}%` };
    }

    const projects = await Project.findAll({
      where,
      include: [
        { 
          model: User, 
          as: 'researcher', 
          attributes: ['name'] 
        },
        {
          model: Report,
          as: 'Reports',
          include: [
            {
              model: ReportReview,
              as: 'reviews',
              where: { expert_id: req.user.user_id },
              required: false
            }
          ]
        }
      ]
    });

    // Process projects to match table format and filter by status if needed
    let processedProjects = projects.map(project => {
      // Only include reports that admin has sent for expert review (not 'submitted' or 'draft')
      const allReports = project.Reports || [];
      const reports = allReports.filter(r => {
        // Show reports that are pending expert review OR that this expert has already reviewed
        if (r.status === 'reviewing') return true;
        if (['expert_approved', 'approved', 'rejected'].includes(r.status) && r.reviews && r.reviews.length > 0) return true;
        return false;
      });
      const reportCount = reports.length;
      
      // Determine overall status
      // If any report is submitted -> To Review
      // If any report is reviewing AND not reviewed by this expert -> To Review
      // Else if all reports are approved/rejected -> Reviewed
      // Else -> Pending (no reports or draft)
      
      let projectStatus = 'Reviewed'; // Default
      
      const pendingReport = reports.find(r => {
        if (r.status === 'reviewing') {
          // Check if this expert has already reviewed it
          const hasReviewed = r.reviews && r.reviews.length > 0;
          return !hasReviewed;
        }
        return false;
      });

      const hasPendingReview = !!pendingReport;
      
      if (hasPendingReview) {
        projectStatus = 'To Review';
      } else if (reportCount === 0) {
        projectStatus = 'No Reports';
      }

      // Find latest report dates
      const latestReport = reports.sort((a, b) => new Date(b.submitted_date) - new Date(a.submitted_date))[0];
      const submissionDate = latestReport ? latestReport.submitted_date : null;
      
      // For now, use updated_at of latest reviewed report
      const latestReviewedReport = reports
        .filter(r => ['approved', 'rejected'].includes(r.status) || (r.reviews && r.reviews.length > 0))
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))[0];
      const assessmentDate = latestReviewedReport ? latestReviewedReport.updated_at : null;

      // Determine which report to show in action
      const actionReport = pendingReport || latestReport;

      console.log(`Project: ${project.project_name}, Status: ${projectStatus}`);
      // console.log('Reports:', reports.map(r => ({ id: r.report_id, status: r.status, period: r.period })));
      // console.log('Action Report:', actionReport ? { id: actionReport.report_id, status: actionReport.status, period: actionReport.period } : 'None');

      return {
        id: project.project_id,
        projectName: project.project_name,
        fiscalYear: new Date(project.created_at).getFullYear() + 543, // Convert to BE
        researcher: project.researcher?.name || 'Unknown',
        reportCount,
        submissionDate,
        assessmentDate,
        status: projectStatus,
        reportId: actionReport ? actionReport.report_id : null,
        reportStatus: actionReport ? actionReport.status : null,
        reportFile: actionReport ? actionReport.file_path : null,
        reportPeriod: actionReport ? actionReport.period : null,
        reportDescription: actionReport ? actionReport.description : null,
        reportBudgetRequest: actionReport ? actionReport.budget_request : null
      };
    });

    if (status && status !== 'All') {
      processedProjects = processedProjects.filter(p => p.status === status);
    }

    if (timeRange) {
      processedProjects = processedProjects.filter(p => p.reportPeriod === timeRange);
    }

    // Sort by latest report submission date (newest first)
    processedProjects.sort((a, b) => {
      if (a.submissionDate && b.submissionDate) {
        return new Date(b.submissionDate) - new Date(a.submissionDate);
      }
      if (a.submissionDate) return -1;
      if (b.submissionDate) return 1;
      return 0;
    });

    res.json({
      success: true,
      data: processedProjects
    });

  } catch (error) {
    console.error('Get expert projects error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโครงการ'
    });
  }
});

// Review a report
router.post('/review-report', verifyToken, checkRole('Expert'), upload.single('file'), async (req, res) => {
  try {
    const expertId = req.user.user_id;
    const { report_id, status, comment } = req.body;
    const file = req.file;

    // Validate input
    if (!report_id || !status) {
      return res.status(400).json({ 
        success: false, 
        message: 'กรุณาระบุข้อมูลให้ครบถ้วน (Report ID, Status)' 
      });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'สถานะไม่ถูกต้อง (ต้องเป็น approved หรือ rejected)' 
      });
    }

    // Check if report exists
    const report = await Report.findByPk(report_id, {
      include: [{ model: Project, as: 'project', attributes: ['project_name'] }]
    });
    if (!report) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายงาน' });
    }

    // Only allow review when admin has sent the report for expert review (status = 'reviewing')
    if (report.status !== 'reviewing') {
      return res.status(403).json({ 
        success: false, 
        message: 'ไม่สามารถประเมินรายงานได้ เนื่องจากแอดมินยังไม่ได้ส่งรายงานให้ประเมิน (สถานะต้องเป็น "กำลังประเมิน")' 
      });
    }

    // Create review entry
    await ReportReview.create({
      report_id,
      expert_id: expertId,
      comments: comment || '',
      recommendation: status === 'approved' ? 'continue' : 'revise', // Map status to recommendation
      reviewed_at: new Date(),
      file_path: file ? file.path : null
    });

    // Always set to expert_approved — admin will make the final decision (approve/reject)
    report.status = 'expert_approved';
    report.changed('updated_at', true);
    await report.save();

    // Notify Admin(s) that expert has completed review
    const admins = await User.findAll({ where: { role: 'Admin' }, attributes: ['user_id'] });
    const expertRecommendation = status === 'approved' ? 'เห็นควรอนุมัติ' : 'เห็นควรแก้ไข';
    const projectName = report.project?.project_name || 'ไม่ทราบชื่อโครงการ';
    for (const admin of admins) {
      await createNotification(
        admin.user_id,
        'REPORT_STATUS_UPDATE',
        `ผู้ทรงคุณวุฒิประเมินรายงานโครงการ "${projectName}" เสร็จแล้ว (${expertRecommendation}) — รอแอดมินตรวจสอบและส่งผลให้นักวิจัย`,
        report.report_id,
        'Report'
      );
    }

    res.json({
      success: true,
      message: 'บันทึกผลการประเมินเรียบร้อยแล้ว'
    });

  } catch (error) {
    console.error('Review report error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการบันทึกผลการประเมิน'
    });
  }
});

export default router;
