import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Op } from 'sequelize';
import { Report, Project, User, ReportReview, ProjectReview } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { createNotification } from '../utils/notificationHelper.js';

const router = express.Router();

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/reports';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `report-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

// Get stats (Admin)
router.get('/stats', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const totalReports = await Report.count({ where: { status: { [Op.ne]: 'cancelled' } } });
    const researcherReports = await Report.count({ where: { status: 'submitted' } }); 
    const expertReviews = await ReportReview.count();
    
    // waitingApproval matches reports that are:
    // 1. 'reviewing' AND have expert reviews
    // 2. OR 'expert_approved'
    const waitingApproval = await Report.count({
      where: {
        [Op.or]: [
          { status: 'expert_approved' },
          { 
            status: 'reviewing',
            // We can't easily check for include length in simple count with where clause here efficiently in all Sequelize versions without distinct/group logic sometimes.
            // But since 'reviewing' means Sent to Expert, and we want to know if Expert replied, checking for ReportReview existence is correct.
            // But if status is 'reviewing', it implies it is with expert.
            // Admin only needs to approve if Expert is done.
            // If Expert approves 6mo, it goes to 'approved'.
            // If Expert approves 12mo, it goes to 'expert_approved'.
            // So 'expert_approved' is definitely waiting for admin.
            // What about 'reviewing' where expert has commented but not final?
            // Usually 'reviewing' means "In Progress with Expert".
            // If I look at frontend ReportAdmin.jsx: 
            // if ((status === 'reviewing' && hasExpertReview) || status === 'expert_approved') -> Waiting Final Approval
          }
        ]
      },
      include: [{
        model: ReportReview,
        as: 'reviews',
        required: false // We need to filter manually or use better query
      }]
    });
    
    // Let's refine the count manually or with better query
    // Actually, let's keep it simple. Count 'expert_approved' + 'reviewing' with reviews.
    
    // Reports that are expert_approved
    const countExpertApproved = await Report.count({ where: { status: 'expert_approved' } });
    
    // Reports that are reviewing AND have reviews
    const countReviewingWithReviews = await Report.count({
        where: { status: 'reviewing' },
        include: [{
            model: ReportReview,
            as: 'reviews',
            required: true
        }]
    });
    
    const waitingApprovalCount = countExpertApproved + countReviewingWithReviews;

    res.json({
      success: true,
      data: {
        totalReports,
        researcherReports,
        expertReviews,
        waitingApproval: waitingApprovalCount
      }
    });
  } catch (error) {
    console.error('Get report stats error:', error);
    res.status(500).json({ success: false, message: 'Error fetching stats' });
  }
});

// Get activity (Admin)
router.get('/activity', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    // Recent report approvals/rejections
    const recentReports = await Report.findAll({
      where: {
        status: { [Op.in]: ['approved', 'rejected', 'reviewing', 'expert_approved', 'scheduled'] }
      },
      order: [['updated_at', 'DESC']],
      include: [
        { model: Project, as: 'project', attributes: ['project_name', 'researcher_id'],
          include: [{ model: User, as: 'researcher', attributes: ['user_id', 'name'] }]
        },
        { model: User, as: 'researcher', attributes: ['user_id', 'name'] }
      ]
    });

    // Recent reviews (if ReportReview has timestamps)
    const recentReviews = await ReportReview.findAll({
      limit: 5,
      order: [['reviewed_at', 'DESC']],
      include: [
        { 
          model: Report, 
          as: 'report',
          include: [{ model: Project, as: 'project', attributes: ['project_name'] }]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        reports: recentReports,
        reviews: recentReviews
      }
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching activity',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get all reports (Admin)
router.get('/', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { year, researcher_name, project_name, status, period, funding_type } = req.query;
    
    const whereClause = {};
    const projectWhereClause = {};
    const researcherWhereClause = {};
    
    // Dynamic include for reviews
    const reviewInclude = {
      model: ReportReview,
      as: 'reviews',
      include: [
        { model: User, as: 'expert', attributes: ['name'] }
      ]
    };

    if (status) {
      if (status === 'waiting_approval') {
        whereClause.status = { [Op.in]: ['reviewing', 'expert_approved'] };
        reviewInclude.required = true; // Only return reports that have reviews
      } else {
        whereClause.status = status;
      }
    } else {
      // By default, exclude cancelled reports from admin view
      whereClause.status = { [Op.ne]: 'cancelled' };
    }
    
    if (period) whereClause.period = period;

    if (year) {
      // Assuming year is fiscal year (created_at year + 543)
      // Or just simple year filtering on created_at
      const start = new Date(`${year - 543}-01-01`);
      const end = new Date(`${year - 543}-12-31`);
      projectWhereClause.created_at = { [Op.between]: [start, end] };
    }

    if (project_name) {
      projectWhereClause.project_name = { [Op.like]: `%${project_name}%` };
    }

    if (funding_type) {
      projectWhereClause.funding_type = funding_type;
    }

    if (researcher_name) {
      researcherWhereClause.name = { [Op.like]: `%${researcher_name}%` };
    }

    const reports = await Report.findAll({
      where: whereClause,
      include: [
        { 
          model: Project, 
          as: 'project', 
          where: projectWhereClause,
          attributes: ['project_id', 'project_name', 'funding_type', 'created_at']
        },
        { 
          model: User, 
          as: 'researcher', 
          where: researcherWhereClause,
          attributes: ['user_id', 'name'] 
        },
        reviewInclude
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching reports',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get report by ID
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id, {
      include: [
        { model: Project, as: 'project' },
        { model: User, as: 'researcher', attributes: ['name'] }
      ]
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายงาน' });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรายงาน' });
  }
});

// Submit a report
router.post('/', verifyToken, checkRole('Researcher'), upload.single('file'), async (req, res) => {
  try {
    const { project_id, period, budget_request, description, productivity } = req.body;
    const researcher_id = req.user.user_id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'กรุณาอัปโหลดไฟล์รายงาน' });
    }

    // Check if project exists and belongs to researcher
    const project = await Project.findOne({
      where: { project_id, researcher_id }
    });

    if (!project) {
      return res.status(404).json({ success: false, message: 'ไม่พบโครงการหรือคุณไม่มีสิทธิ์' });
    }

    // Only allow report submission when project status is 'collected' (รับเล่มแล้ว)
    if (project.status !== 'collected') {
      return res.status(403).json({ success: false, message: 'ไม่สามารถส่งรายงานได้ สถานะโครงการต้องเป็น "รับเล่มแล้ว" เท่านั้น' });
    }

    // Check if report for this period already exists
    const existingReport = await Report.findOne({
      where: { project_id, period }
    });

    if (existingReport) {
      // Update existing report
      existingReport.file_path = file.path;
      existingReport.status = 'submitted';
      existingReport.submitted_date = new Date();
      if (budget_request) existingReport.budget_request = budget_request;
      if (description) existingReport.description = description;
      if (productivity) existingReport.productivity = productivity;
      await existingReport.save();

      // Notify Admin(s) that a report has been submitted
      const admins = await User.findAll({ where: { role: 'Admin' }, attributes: ['user_id'] });
      for (const admin of admins) {
        await createNotification(
            admin.user_id,
            'REPORT_SUBMITTED',
            `มีรายงานใหม่สำหรับโครงการ "${project.project_name}" รอตรวจสอบ`,
            existingReport.id,
            'Report'
        );
      }

      return res.json({
        success: true,
        message: 'อัปเดตรายงานเรียบร้อยแล้ว',
        data: existingReport
      });
    }

    // Create new report
    const report = await Report.create({
      project_id,
      researcher_id,
      period,
      file_path: file.path,
      status: 'submitted',
      submitted_date: new Date(),
      budget_request: budget_request || null,
      description: description || null,
      productivity: productivity || null,
    });

    // Notify Admin(s) that a report has been submitted
    const admins = await User.findAll({ where: { role: 'Admin' }, attributes: ['user_id'] });
    for (const admin of admins) {
      await createNotification(
          admin.user_id,
          'REPORT_SUBMITTED',
          `มีรายงานใหม่สำหรับโครงการ "${project.project_name}" รอตรวจสอบ`,
          report.id,
          'Report'
      );
    }

    res.status(201).json({
      success: true,
      message: 'ส่งรายงานเรียบร้อยแล้ว',
      data: report
    });

  } catch (error) {
    console.error('Submit report error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการส่งรายงาน'
    });
  }
});

// Admin review report (Approve/Reject)
router.put('/:id/admin-review', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment, presentation_date } = req.body;

    // Extend statuses
    if (!['reviewing', 'rejected', 'approved', 'scheduled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'สถานะไม่ถูกต้อง' });
    }

    const report = await Report.findByPk(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายงาน' });
    }

    report.status = status;
    if (status === 'rejected') {
      report.admin_comment = comment;
    } else {
      // If approved (reviewing or final approved), clear any previous rejection comment
      report.admin_comment = null;
    }
    
    if (presentation_date) {
      report.presentation_date = presentation_date;
    }

    // If Admin approves (final approval), append Expert's comment to Admin's comment (if any)
    // so Researcher can see it easily if they only look at admin_comment
    if (status === 'approved') {
      // Logic: If there are multiple experts, admin should not be able to approve 
      // if not all experts have reviewed.
      const projectReviews = await ProjectReview.findAll({
        where: { project_id: report.project_id }
      });
      const assignedExpertCount = projectReviews.length;

      // Count unique expert reviews for this report
      const reviews = await ReportReview.findAll({
        where: { report_id: id }
      });
      const uniqueReviewers = new Set(reviews.map(r => r.expert_id));
      const reviewedCount = uniqueReviewers.size;

      // If assigned > 1, enforce all must review
      // Or generally enforce all assigned must review regardless of count (safer)
      if (assignedExpertCount > 0 && reviewedCount < assignedExpertCount) {
         return res.status(400).json({ 
           success: false, 
           message: `ไม่สามารถอนุมัติได้ เนื่องจากผู้ทรงคุณวุฒิยังประเมินไม่ครบ (${reviewedCount}/${assignedExpertCount})` 
         });
      }

      const latestReview = await ReportReview.findOne({
        where: { report_id: id },
        order: [['reviewed_at', 'DESC']]
      });
      
      // Expert comments are accessible via report.reviews — no need to duplicate in admin_comment
    }

    await report.save();

    // If 12-month report is approved, auto-complete the project
    if (status === 'approved' && report.period === '12') {
      const project = await Project.findByPk(report.project_id);
      if (project && project.status !== 'completed') {
        project.status = 'completed';
        await project.save();
        console.log(`Project ${project.project_id} auto-completed: 12-month report approved`);

        // Notify researcher that project is completed
        await createNotification(
          project.researcher_id,
          'PROJECT_STATUS_UPDATE',
          `โครงการ "${project.project_name}" เสร็จสิ้นแล้ว เนื่องจากรายงานรอบ 12 เดือนได้รับการอนุมัติ`,
          project.project_id,
          'Project'
        );
      }
    }

    // Notify Experts when admin sends report for review
    if (status === 'reviewing') {
      const project = await Project.findByPk(report.project_id, { attributes: ['project_name'] });
      const projectReviews = await ProjectReview.findAll({
        where: { project_id: report.project_id }
      });
      for (const review of projectReviews) {
        await createNotification(
            review.expert_id,
            'REPORT_SUBMITTED',
            `มีรายงานรอประเมินสำหรับโครงการ "${project?.project_name || 'ไม่ทราบชื่อ'}"`,
            report.report_id,
            'Report'
        );
      }
    }

    // Create Notification for Researcher
    // Fetch project name for notification messages
    const notifProject = await Project.findByPk(report.project_id, { attributes: ['project_name'] });
    const notifProjectName = notifProject?.project_name || 'ไม่ทราบชื่อโครงการ';

    let notifMessage = '';
    if (status === 'reviewing') {
      notifMessage = `รายงานรอบ ${report.period === 'final' ? 'ฉบับสมบูรณ์' : report.period + ' เดือน'} โครงการ "${notifProjectName}" ของคุณอยู่ระหว่างการประเมินโดยผู้ทรงคุณวุฒิ`;
    } else if (status === 'rejected') {
      notifMessage = `รายงานโครงการ "${notifProjectName}" ของคุณไม่ผ่านการอนุมัติ: ${comment || 'กรุณาตรวจสอบข้อเสนอแนะ'}`;
    } else if (status === 'approved') {
      notifMessage = `รายงานโครงการ "${notifProjectName}" ของคุณได้รับการอนุมัติเรียบร้อยแล้ว`;
    } else if (status === 'scheduled') {
      const dateStr = report.presentation_date
        ? new Date(report.presentation_date).toLocaleString('th-TH', {
            dateStyle: 'medium',
            timeStyle: 'short'
          })
        : '';
      notifMessage = `มีการนัดหมายการนำเสนอรายงานรอบ ${report.period} เดือน โครงการ "${notifProjectName}" วันที่ ${dateStr}`;
    }

    if (notifMessage) {
      await createNotification(
        report.researcher_id,
        'REPORT_STATUS_UPDATE',
        notifMessage,
        report.report_id,
        'Report'
      );
    }

    let message = 'บันทึกผลการตรวจสอบเรียบร้อยแล้ว';
    if (status === 'reviewing') message = 'อนุมัติรายงานเรียบร้อยแล้ว (ส่งต่อผู้ทรงฯ)';
    if (status === 'rejected') message = 'ไม่อนุมัติรายงานเรียบร้อยแล้ว (ส่งคืนแก้ไข)';
    if (status === 'approved') message = 'อนุมัติรายงานขั้นสุดท้ายเรียบร้อยแล้ว';
    if (status === 'scheduled') message = 'นัดหมายการนำเสนอเรียบร้อยแล้ว';

    // Check if project was auto-completed
    let projectCompleted = false;
    if (status === 'approved' && report.period === '12') {
      const updatedProject = await Project.findByPk(report.project_id);
      if (updatedProject && updatedProject.status === 'completed') {
        projectCompleted = true;
      }
    }

    res.json({
      success: true,
      message,
      data: report,
      projectCompleted,
    });

  } catch (error) {
    console.error('Admin review report error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการตรวจสอบรายงาน'
    });
  }
});

// Admin: Sync project statuses for already-approved 12-month reports

// Researcher: Update own report (only if status is 'submitted')
router.put('/:id', verifyToken, checkRole('Researcher'), upload.single('file'), async (req, res) => {
  try {
    const { id } = req.params;
    const researcher_id = req.user.user_id;

    const report = await Report.findByPk(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายงาน' });
    }

    if (report.researcher_id !== researcher_id) {
      return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์แก้ไขรายงานนี้' });
    }

    // Only allow editing when status is 'submitted' (before admin takes action)
    if (report.status !== 'submitted') {
      return res.status(403).json({ success: false, message: 'ไม่สามารถแก้ไขรายงานที่ดำเนินการแล้ว' });
    }

    const { description, budget_request } = req.body;
    if (description !== undefined) report.description = description;
    if (budget_request !== undefined) report.budget_request = budget_request;

    if (req.file) {
      report.file_path = req.file.path;
    }

    report.submitted_date = new Date();
    await report.save();

    res.json({ success: true, message: 'แก้ไขรายงานเรียบร้อยแล้ว', data: report });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการแก้ไขรายงาน' });
  }
});

// Researcher: Cancel own report (only if status is 'submitted')
router.put('/:id/cancel', verifyToken, checkRole('Researcher'), async (req, res) => {
  try {
    const { id } = req.params;
    const researcher_id = req.user.user_id;

    const report = await Report.findByPk(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายงาน' });
    }

    if (report.researcher_id !== researcher_id) {
      return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์ยกเลิกรายงานนี้' });
    }

    // Only allow cancellation when status is 'submitted' (before admin takes action)
    if (report.status !== 'submitted') {
      return res.status(403).json({ success: false, message: 'ไม่สามารถยกเลิกรายงานที่ดำเนินการแล้ว' });
    }

    report.status = 'cancelled';
    await report.save();

    res.json({ success: true, message: 'ยกเลิกการส่งรายงานเรียบร้อยแล้ว', data: report });
  } catch (error) {
    console.error('Cancel report error:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการยกเลิกรายงาน' });
  }
});

// Admin: Sync project statuses for already-approved 12-month reports
router.post('/sync-completed-projects', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    // Find all approved 12-month reports whose projects are NOT yet completed
    const approvedReports = await Report.findAll({
      where: { period: '12', status: 'approved' },
      include: [{
        model: Project,
        as: 'project',
        where: { status: { [Op.ne]: 'completed' } },
        required: true,
      }],
    });

    let updatedCount = 0;
    for (const report of approvedReports) {
      const project = report.project;
      project.status = 'completed';
      await project.save();
      updatedCount++;
      console.log(`Sync: Project ${project.project_id} ("${project.project_name}") -> completed`);

      await createNotification(
        project.researcher_id,
        'PROJECT_STATUS_UPDATE',
        `โครงการ "${project.project_name}" ถูกเปลี่ยนสถานะเป็น "เสร็จสิ้น" (ซิงค์จากรายงาน 12 เดือนที่อนุมัติแล้ว)`,
        project.project_id,
        'Project'
      );
    }

    res.json({
      success: true,
      message: `ซิงค์สถานะโครงการเสร็จสิ้นเรียบร้อย (อัปเดต ${updatedCount} โครงการ)`,
      updatedCount,
    });
  } catch (error) {
    console.error('Sync completed projects error:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการซิงค์สถานะโครงการ' });
  }
});

export default router;
