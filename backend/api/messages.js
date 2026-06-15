import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Message, User, MessageRead, sequelize } from '../src/model/index.js';
import { verifyToken, checkRole } from '../middleware/auth.middleware.js';
import { Op } from 'sequelize';

const router = express.Router();

// Configure Multer for chat file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/chat';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `chat-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Get latest message info per project (for sorting & preview in project cards)
router.get('/projects/latest', verifyToken, async (req, res) => {
  try {
    // Find the latest message_id per project first
    const latestIds = await Message.findAll({
      attributes: [
        'project_id',
        [sequelize.fn('MAX', sequelize.col('message_id')), 'max_id'],
      ],
      where: {
        project_id: { [Op.ne]: null },
      },
      group: ['project_id'],
      raw: true,
    });

    if (latestIds.length === 0) {
      return res.json({});
    }

    const ids = latestIds.map(r => r.max_id);

    const messages = await Message.findAll({
      where: { message_id: { [Op.in]: ids } },
      include: [{ model: User, as: 'sender', attributes: ['user_id', 'name'] }],
      raw: false,
    });

    const map = {};
    messages.forEach(m => {
      map[m.project_id] = {
        timestamp: m.created_at,
        sender_id: m.sender_id,
        sender_name: m.sender?.name || null,
        content: m.content || null,
        file_url: m.file_url || null,
        file_type: m.file_type || null,
      };
    });

    res.json(map);
  } catch (error) {
    console.error('Error fetching latest project messages:', error);
    res.status(500).json({ message: 'Error fetching latest project messages' });
  }
});

// Get unread message count (grouped by sender)
router.get('/unread-count', verifyToken, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const counts = await Message.findAll({
      attributes: [
        'sender_id',
        [sequelize.fn('COUNT', sequelize.col('message_id')), 'count'],
      ],
      where: {
        receiver_id: userId,
        sender_id: { [Op.ne]: userId },
        is_read: false,
      },
      group: ['sender_id'],
      raw: true,
    });

    const total = counts.reduce((sum, c) => sum + parseInt(c.count), 0);
    res.json({ total, perUser: counts });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'Error fetching unread count' });
  }
});

// Get unread message count per project
router.get('/unread-count/projects', verifyToken, async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Direct messages sent TO me (not by me) that are unread (shared is_read is fine for 1-to-1)
    const directCounts = await Message.findAll({
      attributes: [
        'project_id',
        [sequelize.fn('COUNT', sequelize.col('message_id')), 'count'],
      ],
      where: {
        receiver_id: userId,
        sender_id: { [Op.ne]: userId },
        is_read: false,
        project_id: { [Op.ne]: null },
        type: { [Op.ne]: 'group' },
      },
      group: ['project_id'],
      raw: true,
    });

    // Group messages: per-user unread via message_reads (NOT EXISTS = not yet read by me)
    const [groupCounts] = await sequelize.query(
      `SELECT project_id, COUNT(*) as count
       FROM messages m
       WHERE m.type = 'group'
         AND m.sender_id != :userId
         AND m.project_id IS NOT NULL
         AND NOT EXISTS (
           SELECT 1 FROM message_reads mr
           WHERE mr.message_id = m.message_id AND mr.user_id = :userId
         )
       GROUP BY m.project_id`,
      { replacements: { userId } }
    );

    const map = {};
    directCounts.forEach(r => {
      map[r.project_id] = (map[r.project_id] || 0) + parseInt(r.count);
    });
    groupCounts.forEach(r => {
      map[r.project_id] = (map[r.project_id] || 0) + parseInt(r.count);
    });

    res.json(map);
  } catch (error) {
    console.error('Error fetching project unread counts:', error);
    res.status(500).json({ message: 'Error fetching project unread counts' });
  }
});

// Mark all messages in a project as read for current user
router.put('/read/project/:projectId', verifyToken, async (req, res) => {
  try {
    const currentUserId = req.user.user_id;
    const projectId = parseInt(req.params.projectId);

    // Mark direct messages sent to me in this project (shared is_read is fine for 1-to-1)
    await Message.update(
      { is_read: true },
      {
        where: {
          project_id: projectId,
          receiver_id: currentUserId,
          type: { [Op.ne]: 'group' },
          is_read: false,
        },
      }
    );

    // For group messages: insert per-user read records (does not affect other users)
    await sequelize.query(
      `INSERT OR IGNORE INTO message_reads (message_id, user_id, read_at)
       SELECT m.message_id, :userId, CURRENT_TIMESTAMP
       FROM messages m
       WHERE m.project_id = :projectId
         AND m.type = 'group'
         AND m.sender_id != :userId
         AND NOT EXISTS (
           SELECT 1 FROM message_reads mr
           WHERE mr.message_id = m.message_id AND mr.user_id = :userId
         )`,
      { replacements: { userId: currentUserId, projectId } }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking project messages as read:', error);
    res.status(500).json({ message: 'Error marking project messages as read' });
  }
});

// Mark messages as read from a specific user
router.put('/read/:otherUserId', verifyToken, async (req, res) => {
  try {
    const currentUserId = req.user.user_id;
    const otherUserId = parseInt(req.params.otherUserId);

    await Message.update(
      { is_read: true },
      {
        where: {
          sender_id: otherUserId,
          receiver_id: currentUserId,
          is_read: false,
        },
      }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ message: 'Error marking messages as read' });
  }
});

// Get admin contact info (for Researchers/Experts to know who to chat with)
router.get('/admin-contact', verifyToken, async (req, res) => {
    try {
        const admin = await User.findOne({ where: { role: 'Admin' } });
        if (!admin) {
            return res.status(404).json({ message: 'No admin found' });
        }
        res.json({ user_id: admin.user_id, name: admin.name });
    } catch (error) {
        res.status(500).json({ message: 'Error finding admin' });
    }
});

// Get list of chat users (for Admin)
router.get('/users', verifyToken, checkRole('Admin'), async (req, res) => {
  try {
    const adminId = req.user.user_id;

    const messages = await Message.findAll({
        where: {
            [Op.or]: [
                { sender_id: adminId },
                { receiver_id: adminId }
            ]
        },
        order: [['created_at', 'DESC']],
        include: [
            { model: User, as: 'sender', attributes: ['user_id', 'name', 'role'] },
            { model: User, as: 'receiver', attributes: ['user_id', 'name', 'role'] }
        ]
    });

    const usersMap = new Map();

    messages.forEach(msg => {
        const otherUser = msg.sender_id === adminId ? msg.receiver : msg.sender;
        if (!otherUser) return; // Should not happen but safety check
        
        if (!usersMap.has(otherUser.user_id)) {
            usersMap.set(otherUser.user_id, {
                user: otherUser,
                lastMessage: msg
            });
        }
    });

    const result = Array.from(usersMap.values());
    res.json(result);

  } catch (error) {
    console.error('Error fetching chat users:', error);
    res.status(500).json({ message: 'Error fetching chat users' });
  }
});

// Get conversation with a user
router.get('/:otherUserId', verifyToken, async (req, res) => {
  try {
    const currentUserId = req.user.user_id;
    const otherUserId = parseInt(req.params.otherUserId);

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: currentUserId, receiver_id: otherUserId },
          { sender_id: otherUserId, receiver_id: currentUserId },
        ],
      },
      order: [['created_at', 'ASC']],
      include: [
          { model: User, as: 'sender', attributes: ['user_id', 'name'] },
          { model: User, as: 'receiver', attributes: ['user_id', 'name'] }
      ]
    });

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Error fetching messages' });
  }
});

// Get messages for a project (Group Chat or Contextual Direct)
router.get('/project/:projectId', verifyToken, async (req, res) => {
    try {
        const projectId = parseInt(req.params.projectId);
        const { type } = req.query; // 'group' or undefined (all)
        
        const where = { project_id: projectId };
        if (type) {
            where.type = type;
        }

        const messages = await Message.findAll({
            where,
            include: [
                { model: User, as: 'sender', attributes: ['user_id', 'name', 'role'] },
                // For group chat, receiver might be null or irrelevant, but we include if exists
                { model: User, as: 'receiver', attributes: ['user_id', 'name', 'role'], required: false }
            ],
            order: [['created_at', 'ASC']]
        });
        
        res.json(messages);
    } catch (error) {
        console.error('Error fetching project messages:', error);
        res.status(500).json({ message: 'Error fetching messages' });
    }
});

// Send a message (with optional file/image)
router.post('/', verifyToken, upload.single('file'), async (req, res) => {
  try {
    const { receiverId, content, projectId, type = 'direct' } = req.body;
    const senderId = req.user.user_id;

    let finalReceiverId = receiverId ? parseInt(receiverId) : null;

    // For group messages, receiver is not required
    if (type === 'group') {
      finalReceiverId = finalReceiverId || senderId;
    } else if (type === 'direct' && !finalReceiverId) {
        // If no receiver specified and user is not admin, send to an admin
        if (req.user.role !== 'Admin') {
            const admin = await User.findOne({ where: { role: 'Admin' } });
            if (admin) {
                finalReceiverId = admin.user_id;
            } else {
                return res.status(404).json({ message: 'No admin found to send message to.' });
            }
        } else {
             return res.status(400).json({ message: 'Receiver ID is required.' });
        }
    }

    // Build file info if uploaded
    let fileUrl = null;
    let fileName = null;
    let fileType = null;

    if (req.file) {
      fileUrl = `/uploads/chat/${req.file.filename}`;
      fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      fileType = req.file.mimetype;
    }

    // Must have either content or file
    if (!content && !fileUrl) {
      return res.status(400).json({ message: 'Message must have content or a file.' });
    }

    const message = await Message.create({
      sender_id: senderId,
      receiver_id: finalReceiverId,
      content: content || null,
      project_id: projectId ? parseInt(projectId) : null,
      type,
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
    });

    // For group messages: auto-mark as read for the sender so it never
    // appears as unread for themselves, and so the ChatV3 poll won't keep
    // re-triggering markProjectAsRead on every fetch cycle.
    if (type === 'group') {
      await MessageRead.findOrCreate({
        where: { message_id: message.message_id, user_id: senderId },
        defaults: { read_at: new Date() },
      });
    }

    // Fetch the created message with sender info to return
    const fullMessage = await Message.findByPk(message.message_id, {
        include: [
            { model: User, as: 'sender', attributes: ['user_id', 'name'] },
            { model: User, as: 'receiver', attributes: ['user_id', 'name'] }
        ]
    });

    res.status(201).json(fullMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Error sending message' });
  }
});

export default router;
