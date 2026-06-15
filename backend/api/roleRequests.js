import express from 'express';
import { RoleRequest, User } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { createNotification } from '../utils/notificationHelper.js';
import { Op } from 'sequelize';

const router = express.Router();

// Guest: Create role request
router.post('/', verifyToken, checkRole('Guest'), async (req, res) => {
  try {
    const { requested_role, reason, expertise, organization } = req.body;
    const user_id = req.user.user_id;

    // Validate input
    if (!requested_role || !reason) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
      });
    }

    // Check if requested_role is valid
    if (!['Researcher', 'Expert'].includes(requested_role)) {
      return res.status(400).json({
        success: false,
        message: 'สามารถขอเป็น Researcher หรือ Expert เท่านั้น',
      });
    }

    // Check if user already has a pending request
    const existingRequest = await RoleRequest.findOne({
      where: {
        user_id,
        status: 'pending',
      },
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'คุณมีคำขอที่รอการพิจารณาอยู่แล้ว กรุณารอการอนุมัติก่อนส่งคำขอใหม่',
      });
    }

    // Validate reason length
    if (reason.length < 10 || reason.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'เหตุผลต้องมีความยาวระหว่าง 10-2000 ตัวอักษร',
      });
    }

    // Validate expertise for Expert role
    if (requested_role === 'Expert' && (!expertise || !organization)) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาระบุความเชี่ยวชาญและหน่วยงานสำหรับการขอเป็นผู้ทรงคุณวุฒิ',
      });
    }

    // Create role request
    const roleRequest = await RoleRequest.create({
      user_id,
      requested_role,
      reason,
      expertise: requested_role === 'Expert' ? expertise : null,
      organization,
      supporting_documents: null,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'ส่งคำขอเรียบร้อยแล้ว รอการพิจารณาจากผู้ดูแลระบบ',
      data: roleRequest,
    });
  } catch (error) {
    console.error('Create role request error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการส่งคำขอ',
      error: error.message,
    });
  }
});

// Guest: Get own role requests
router.get('/my-requests', verifyToken, checkRole('Guest'), async (req, res) => {
  try {
    const user_id = req.user.user_id;

    const requests = await RoleRequest.findAll({
      where: { user_id },
      include: [
        {
          model: User,
          as: 'admin',
          attributes: ['user_id', 'name', 'email'],
        },
      ],
      order: [['requested_at', 'DESC']],
    });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำขอ',
    });
  }
});

// Admin: Get all role requests
router.get('/', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { status } = req.query;

    const whereClause = {};
    if (status) {
      whereClause.status = status;
    }

    const requests = await RoleRequest.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['user_id', 'name', 'email', 'role'],
        },
        {
          model: User,
          as: 'admin',
          attributes: ['user_id', 'name', 'email'],
        },
      ],
      order: [['requested_at', 'DESC']],
    });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error('Get role requests error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำขอ',
    });
  }
});

// Admin: Get role request by ID
router.get('/:id', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const request = await RoleRequest.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['user_id', 'name', 'email', 'role'],
        },
        {
          model: User,
          as: 'admin',
          attributes: ['user_id', 'name', 'email'],
        },
      ],
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบคำขอ',
      });
    }

    res.json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error('Get role request error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำขอ',
    });
  }
});

// Admin: Approve role request
router.put('/:id/approve', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { admin_comment } = req.body;
    const admin_id = req.user.user_id;

    const request = await RoleRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบคำขอ',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'คำขอนี้ได้รับการพิจารณาไปแล้ว',
      });
    }

    // Update request status
    request.status = 'approved';
    request.admin_id = admin_id;
    request.admin_comment = admin_comment || null;
    request.processed_at = new Date();
    await request.save();

    // Update user role
    const user = await User.findByPk(request.user_id);
    user.role = request.requested_role;
    user.account_status = 'active';
    await user.save();

    // Notify User
    await createNotification(
      request.user_id,
      'ROLE_REQUEST_STATUS',
      `คำขอสิทธิ์เป็น ${request.requested_role} ของคุณได้รับการอนุมัติแล้ว`,
      request.id,
      'RoleRequest'
    );

    res.json({
      success: true,
      message: 'อนุมัติคำขอเรียบร้อยแล้ว',
      data: request,
    });
  } catch (error) {
    console.error('Approve role request error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการอนุมัติคำขอ',
    });
  }
});

// Admin: Reject role request
router.put('/:id/reject', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const { admin_comment } = req.body;
    const admin_id = req.user.user_id;

    if (!admin_comment || admin_comment.length < 20) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาระบุเหตุผลในการปฏิเสธอย่างน้อย 20 ตัวอักษร',
      });
    }

    const request = await RoleRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบคำขอ',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'คำขอนี้ได้รับการพิจารณาไปแล้ว',
      });
    }

    // Update request status
    request.status = 'rejected';
    request.admin_id = admin_id;
    request.admin_comment = admin_comment;
    request.processed_at = new Date();
    await request.save();

    // Notify User
    await createNotification(
      request.user_id,
      'ROLE_REQUEST_STATUS',
      `คำขอสิทธิ์เป็น ${request.requested_role} ของคุณถูกปฏิเสธ เนื่องจาก: ${admin_comment}`,
      request.id,
      'RoleRequest'
    );

    res.json({
      success: true,
      message: 'ปฏิเสธคำขอเรียบร้อยแล้ว',
      data: request,
    });
  } catch (error) {
    console.error('Reject role request error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการปฏิเสธคำขอ',
    });
  }
});

// Admin: Get statistics
router.get('/statistics/summary', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const totalPending = await RoleRequest.count({ where: { status: 'pending' } });
    const totalApproved = await RoleRequest.count({ where: { status: 'approved' } });
    const totalRejected = await RoleRequest.count({ where: { status: 'rejected' } });
    const totalResearcher = await RoleRequest.count({
      where: { requested_role: 'Researcher', status: 'pending' },
    });
    const totalExpert = await RoleRequest.count({
      where: { requested_role: 'Expert', status: 'pending' },
    });

    res.json({
      success: true,
      data: {
        pending: totalPending,
        approved: totalApproved,
        rejected: totalRejected,
        pending_researcher: totalResearcher,
        pending_expert: totalExpert,
      },
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ',
    });
  }
});

export default router;
