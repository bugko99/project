import express from 'express';
import { Notification, NotificationSetting, Project, ProjectReview, Report, ReportReview, User } from '../src/model/index.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { Op } from 'sequelize';

const router = express.Router();

// =============================================
// Global Notification Settings (Admin only)
// MUST be defined BEFORE /:id routes
// =============================================

// Get global notification settings
router.get('/settings', verifyToken, async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    try {
        let setting = await NotificationSetting.findOne({ order: [['id', 'ASC']] });
        if (!setting) {
            setting = await NotificationSetting.create({
                interval_value: 3,
                interval_unit: 'days',
                is_enabled: false,
                updated_by: req.user.user_id
            });
        }
        res.json({ success: true, data: setting });
    } catch (error) {
        console.error('Error fetching notification settings:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการตั้งค่า' });
    }
});

// Update global notification settings
router.put('/settings', verifyToken, async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    try {
        const { interval_value, interval_unit, is_enabled } = req.body;

        const validUnits = ['minutes', 'days', 'months'];
        if (interval_unit && !validUnits.includes(interval_unit)) {
            return res.status(400).json({ success: false, message: 'หน่วยเวลาไม่ถูกต้อง' });
        }

        let setting = await NotificationSetting.findOne({ order: [['id', 'ASC']] });
        if (!setting) {
            setting = await NotificationSetting.create({
                interval_value: interval_value || 3,
                interval_unit: interval_unit || 'days',
                is_enabled: is_enabled !== undefined ? is_enabled : false,
                updated_by: req.user.user_id
            });
        } else {
            if (interval_value !== undefined) setting.interval_value = interval_value;
            if (interval_unit !== undefined) setting.interval_unit = interval_unit;
            if (is_enabled !== undefined) setting.is_enabled = is_enabled;
            setting.updated_by = req.user.user_id;

            if (is_enabled && !setting.last_auto_sent) {
                setting.last_auto_sent = null;
            }

            await setting.save();
        }

        const unitLabels = { minutes: 'นาที', days: 'วัน', months: 'เดือน' };
        const unitLabel = unitLabels[setting.interval_unit] || setting.interval_unit;

        res.json({
            success: true,
            message: is_enabled
                ? `เปิดการแจ้งเตือนอัตโนมัติทุก ${setting.interval_value} ${unitLabel}`
                : 'ปิดการแจ้งเตือนอัตโนมัติแล้ว',
            data: setting
        });
    } catch (error) {
        console.error('Error updating notification settings:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการบันทึกการตั้งค่า' });
    }
});

// Trigger auto notifications (Admin only)
router.post('/trigger-auto', verifyToken, async (req, res) => {
    // Check if user is Admin
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    try {
        let researcherCount = 0;
        let expertCount = 0;
        const now = new Date();

        // Fetch all projects suitable for checking
        // We include those with specific status OR those with deadlines configured
        const projects = await Project.findAll({
            where: {
                status: { [Op.notIn]: ['rejected', 'completed'] } // Ignore completed/rejected
            }
        });

        for (const project of projects) {
            
            // Check Frequency Logic
            // If last_notification_sent is set, check if enough time has passed
            if (project.last_notification_sent && project.notify_frequency_value) {
                const lastSent = new Date(project.last_notification_sent);
                const nextSend = new Date(lastSent);
                
                if (project.notify_frequency_unit === 'minutes') {
                    nextSend.setMinutes(lastSent.getMinutes() + project.notify_frequency_value);
                } else if (project.notify_frequency_unit === 'days') {
                    nextSend.setDate(lastSent.getDate() + project.notify_frequency_value);
                } else if (project.notify_frequency_unit === 'weeks') {
                    nextSend.setDate(lastSent.getDate() + (project.notify_frequency_value * 7));
                } else if (project.notify_frequency_unit === 'months') {
                    nextSend.setMonth(lastSent.getMonth() + project.notify_frequency_value);
                }

                // If not time yet, skip this project
                if (now < nextSend) {
                    continue; 
                }
            }

            let notified = false;
            
            // Check based on status and deadline_date which is central
            const deadline = project.deadline_date ? new Date(project.deadline_date) : null;
            
            // 1. Researcher - Edit Deadline Logic (Status = rejected)
            if (project.status === 'rejected' && deadline && project.researcher_id) {
                // Formatting date with time
                const formattedDate = deadline.toLocaleString('th-TH', { 
                    year: 'numeric', month: 'numeric', day: 'numeric', 
                    hour: '2-digit', minute: '2-digit', second: '2-digit' 
                });
                
                let message = `โครงการ "${project.project_name}" อยู่ระหว่างแก้ไข กำหนดส่งวันที่: ${formattedDate}`;
                
                await Notification.create({
                    user_id: project.researcher_id,
                    type: 'system',
                    message: message,
                    related_id: project.project_id,
                    related_type: 'Project'
                });
                notified = true;
                researcherCount++;
            }

            // 2. Researcher - Receive Report Logic (Status = waiting_for_collection)
            if (project.status === 'waiting_for_collection' && deadline && project.researcher_id) {
                const formattedDate = deadline.toLocaleString('th-TH', { 
                    year: 'numeric', month: 'numeric', day: 'numeric', 
                    hour: '2-digit', minute: '2-digit', second: '2-digit' 
                });

                let message = `โครงการ "${project.project_name}" รอรับเล่ม กำหนดรับวันที่: ${formattedDate}`;

                await Notification.create({
                    user_id: project.researcher_id,
                    type: 'system',
                    message: message,
                    related_id: project.project_id,
                    related_type: 'Project'
                });
                notified = true;
                researcherCount++;
            }
            
            // 3. Expert - Review Deadline Logic (Status = pending)
            if (project.status === 'pending' && deadline) {
                 const formattedDate = deadline.toLocaleString('th-TH', { 
                    year: 'numeric', month: 'numeric', day: 'numeric', 
                    hour: '2-digit', minute: '2-digit', second: '2-digit' 
                });
                
                let message = `โครงการ "${project.project_name}" รอตรวจสอบ กำหนดตรวจสอบวันที่: ${formattedDate}`;

                // Notify Main Expert
                if (project.expert_id) {
                    await Notification.create({
                        user_id: project.expert_id,
                        type: 'system',
                        message: message,
                        related_id: project.project_id,
                        related_type: 'Project'
                    });
                    notified = true;
                    expertCount++;
                }

                // Notify Reviewers
                 const projectReviews = await ProjectReview.findAll({
                    where: { project_id: project.project_id, status: 'pending' }
                });
                
                for (const review of projectReviews) {
                    if (review.expert_id && review.expert_id !== project.expert_id) {
                         await Notification.create({
                            user_id: review.expert_id,
                            type: 'system',
                            message: message,
                            related_id: project.project_id,
                            related_type: 'Project'
                        });
                        notified = true;
                        expertCount++;
                    }
                }
            }

            // Fallback: If using the specific columns I created (and user might have populated them before via other means, or if we decide to use them in background)
            // But user said "Don't set new dates HERE". They might be set elsewhere.
            // If they are null, the above checks on 'deadline_date' will handle it if status matches.

            
            // If no specific deadline is set, but user clicked "Run Auto", maybe we fallback to generic status update?
            // "การแจ้งเตือนจะต้องอ้างอิงตามเวลาที่แอดมินนัดไว้" -> User said notifications MUST refer to the schedule set by Admin.
            // So if no date set, maybe we don't notify? 
            // Or we keep the old logic as fallback?
            // Let's assume if dates are set, use them. If not, notify typical status updates if it wasn't notified recently.
            
            if (notified) {
                // Update last sent time
                // We use 'update' explicitly to avoid saving stale data
                await Project.update({ last_notification_sent: now }, { where: { project_id: project.project_id } });
            }
        }

        res.json({
            success: true,
            data: {
                researcherCount,
                expertCount
            },
            message: 'ส่งการแจ้งเตือนเรียบร้อยแล้ว'
        });

    } catch (error) {
        console.error('Error triggering auto notifications:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการส่งการแจ้งเตือน'
        });
    }
});

// Get all notifications for the current user (with project info)
router.get('/', verifyToken, async (req, res) => {
    try {
        console.log(`Fetching notifications for user ${req.user.user_id}`);
        const notifications = await Notification.findAll({
            where: { user_id: req.user.user_id },
            order: [['created_at', 'DESC']]
        });

        // Attach project info for notifications related to projects
        const projectIds = [...new Set(
            notifications
                .filter(n => n.related_type === 'Project' && n.related_id)
                .map(n => n.related_id)
        )];

        let projectMap = {};
        if (projectIds.length > 0) {
            const projects = await Project.findAll({
                where: { project_id: projectIds },
                attributes: ['project_id', 'project_name']
            });
            projectMap = projects.reduce((acc, p) => {
                acc[p.project_id] = p.project_name;
                return acc;
            }, {});
        }

        const enrichedNotifications = notifications.map(n => {
            const plain = n.toJSON();
            if (plain.related_type === 'Project' && plain.related_id && projectMap[plain.related_id]) {
                plain.project_name = projectMap[plain.related_id];
            }
            return plain;
        });

        console.log(`Found ${notifications.length} notifications`);

        res.json({
            success: true,
            data: enrichedNotifications
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการแจ้งเตือน'
        });
    }
});

// Mark a notification as read
router.put('/:id/read', verifyToken, async (req, res) => {
    try {
        const notification = await Notification.findOne({
            where: { 
                id: req.params.id,
                user_id: req.user.user_id
            }
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบการแจ้งเตือน'
            });
        }

        notification.is_read = true;
        await notification.save();

        res.json({
            success: true,
            data: notification
        });
    } catch (error) {
        console.error('Error updating notification:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัปเดตการแจ้งเตือน'
        });
    }
});

// Mark all notifications as read
router.put('/read-all', verifyToken, async (req, res) => {
    try {
        await Notification.update(
            { is_read: true },
            { where: { user_id: req.user.user_id, is_read: false } }
        );

        res.json({
            success: true,
            message: 'อ่านทั้งหมดแล้ว'
        });
    } catch (error) {
        console.error('Error updating notifications:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัปเดตการแจ้งเตือน'
        });
    }
});

// Create a notification (Internal use or for testing)
router.post('/', verifyToken, async (req, res) => {
    try {
        const { user_id, type, message, related_id, related_type } = req.body;

        const notification = await Notification.create({
            user_id,
            type,
            message,
            related_id,
            related_type
        });

        res.status(201).json({
            success: true,
            data: notification
        });
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการสร้างการแจ้งเตือน'
        });
    }
});

// =============================================
// Auto-send status notifications to all project owners
// =============================================
export async function sendAutoStatusNotifications() {
    try {
        const setting = await NotificationSetting.findOne({ order: [['id', 'ASC']] });
        if (!setting || !setting.is_enabled) return { sent: false, reason: 'disabled' };

        const now = new Date();

        // Check if enough time has passed since last send
        if (setting.last_auto_sent) {
            const lastSent = new Date(setting.last_auto_sent);
            const nextSend = new Date(lastSent);

            if (setting.interval_unit === 'minutes') {
                nextSend.setMinutes(nextSend.getMinutes() + setting.interval_value);
            } else if (setting.interval_unit === 'months') {
                nextSend.setMonth(nextSend.getMonth() + setting.interval_value);
            } else {
                // default: days
                nextSend.setDate(nextSend.getDate() + setting.interval_value);
            }

            if (now < nextSend) {
                return { sent: false, reason: 'not_yet_time', nextSend };
            }
        }

        // Fetch all active projects (not completed)
        const projects = await Project.findAll({
            where: {
                status: { [Op.notIn]: ['completed'] }
            },
            include: [{
                model: User,
                as: 'researcher',
                attributes: ['user_id', 'name', 'email']
            }]
        });

        const statusLabels = {
            pending: 'รอดำเนินการ',
            approved: 'อนุมัติแล้ว',
            rejected: 'ถูกปฏิเสธ (รอแก้ไข)',
            in_progress: 'กำลังดำเนินการ',
            waiting_for_collection: 'รอรับเล่ม',
            collected: 'รับเล่มแล้ว'
        };

        let notificationCount = 0;

        for (const project of projects) {
            // 1. Researcher notifications — skip if project already has a submitted report
            if (project.researcher_id) {
                const submittedReport = await Report.findOne({
                    where: {
                        project_id: project.project_id,
                        status: { [Op.notIn]: ['draft'] }
                    }
                });

                if (!submittedReport) {
                    const statusText = statusLabels[project.status] || project.status;
                    const deadlineText = project.deadline_date
                        ? ` | กำหนดส่ง: ${new Date(project.deadline_date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}`
                        : '';

                    const message = `[แจ้งเตือนสถานะ] โครงการ "${project.project_name}" สถานะปัจจุบัน: ${statusText}${deadlineText}`;

                    await Notification.create({
                        user_id: project.researcher_id,
                        type: 'auto_status',
                        message,
                        related_id: project.project_id,
                        related_type: 'Project'
                    });
                    notificationCount++;
                }
            }

            // 1b. Researcher — notify about scheduled presentation date
            const scheduledReports = await Report.findAll({
                where: {
                    project_id: project.project_id,
                    status: 'scheduled',
                    presentation_date: { [Op.ne]: null }
                }
            });

            for (const report of scheduledReports) {
                if (!report.researcher_id) continue;
                const formattedDate = new Date(report.presentation_date).toLocaleString('th-TH', {
                    year: 'numeric', month: 'long', day: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                });
                const periodText = report.period === '12' ? 'รอบ 12 เดือน' : `รอบ ${report.period} เดือน`;
                await Notification.create({
                    user_id: report.researcher_id,
                    type: 'auto_status',
                    message: `[แจ้งเตือน] นัดนำเสนอรายงาน${periodText} โครงการ "${project.project_name}" วันที่: ${formattedDate}`,
                    related_id: report.report_id,
                    related_type: 'Report'
                });
                notificationCount++;
            }

            // 2. Expert notifications — notify experts who haven't reviewed a report in 'reviewing' status
            const reviewingReports = await Report.findAll({
                where: {
                    project_id: project.project_id,
                    status: 'reviewing'
                }
            });

            for (const report of reviewingReports) {
                // Find all experts assigned to this project
                const assignedExperts = await ProjectReview.findAll({
                    where: { project_id: project.project_id }
                });

                for (const assignment of assignedExperts) {
                    if (!assignment.expert_id) continue;

                    // Check if expert has already reviewed this report
                    const alreadyReviewed = await ReportReview.findOne({
                        where: {
                            report_id: report.report_id,
                            expert_id: assignment.expert_id
                        }
                    });

                    if (!alreadyReviewed) {
                        const periodText = report.period === '12' ? 'รอบ 12 เดือน' : `รอบ ${report.period} เดือน`;
                        await Notification.create({
                            user_id: assignment.expert_id,
                            type: 'auto_status',
                            message: `[แจ้งเตือน] รายงาน${periodText} โครงการ "${project.project_name}" รอการประเมินจากท่าน`,
                            related_id: report.report_id,
                            related_type: 'Report'
                        });
                        notificationCount++;
                    }
                }
            }
        }

        // Update last_auto_sent
        setting.last_auto_sent = now;
        await setting.save();

        console.log(`🔔 Auto status notifications sent: ${notificationCount} notifications`);
        return { sent: true, count: notificationCount };
    } catch (error) {
        console.error('❌ Error in sendAutoStatusNotifications:', error);
        return { sent: false, reason: 'error', error: error.message };
    }
}

export default router;
