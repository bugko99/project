import sequelize from '../config/database.js';
import User from './User.js';
import Project from './Project.js';
import Report from './Report.js';
import ProjectReview from './ProjectReview.js';
import ReportReview from './ReportReview.js';
import RoleRequest from './RoleRequest.js';
import Message from './Message.js';
import Notification from './Notification.js';
import NotificationSetting from './NotificationSetting.js';
import ProjectMember from './ProjectMember.js';
import ChatRoom from './ChatRoom.js';
import ChatRoomMember from './ChatRoomMember.js';
import MessageRead from './MessageRead.js';

// Define all associations here to avoid circular dependencies

// ── Notifications ────────────────────────────────────────────────
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

NotificationSetting.belongsTo(User, { foreignKey: 'updated_by', as: 'updatedByUser' });

// ── RoleRequests ─────────────────────────────────────────────────
User.hasMany(RoleRequest, { foreignKey: 'user_id', as: 'roleRequests' });
RoleRequest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(RoleRequest, { foreignKey: 'admin_id', as: 'processedRequests' });
RoleRequest.belongsTo(User, { foreignKey: 'admin_id', as: 'admin' });

// ── Projects ─────────────────────────────────────────────────────
Project.belongsTo(User, { foreignKey: 'researcher_id', as: 'researcher' });
Project.belongsTo(User, { foreignKey: 'expert_id', as: 'expert' });

User.hasMany(Project, { foreignKey: 'researcher_id', as: 'researcherProjects' });
User.hasMany(Project, { foreignKey: 'expert_id', as: 'expertProjects' });

// Project many-to-many with Expert Users via ProjectReview (proposal stage)
Project.belongsToMany(User, { through: ProjectReview, foreignKey: 'project_id', otherKey: 'expert_id', as: 'reviewers' });
User.belongsToMany(Project, { through: ProjectReview, foreignKey: 'expert_id', otherKey: 'project_id', as: 'projectsToReview' });

// ── ProjectMembers (project-level roles) ─────────────────────────
Project.hasMany(ProjectMember, { foreignKey: 'project_id', as: 'members' });
ProjectMember.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(ProjectMember, { foreignKey: 'user_id', as: 'projectMemberships' });
ProjectMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ── Reports ──────────────────────────────────────────────────────
Project.hasMany(Report, { foreignKey: 'project_id', as: 'Reports' });
Report.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(Report, { foreignKey: 'researcher_id', as: 'reports' });
Report.belongsTo(User, { foreignKey: 'researcher_id', as: 'researcher' });

// ── ReportReviews ────────────────────────────────────────────────
Report.hasMany(ReportReview, { foreignKey: 'report_id', as: 'reviews' });
ReportReview.belongsTo(Report, { foreignKey: 'report_id', as: 'report' });

User.hasMany(ReportReview, { foreignKey: 'expert_id', as: 'expertReviews' });
ReportReview.belongsTo(User, { foreignKey: 'expert_id', as: 'expert' });

// ── Chat Rooms ───────────────────────────────────────────────────
User.hasMany(ChatRoom, { foreignKey: 'created_by', as: 'createdChatRooms' });
ChatRoom.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

Project.hasMany(ChatRoom, { foreignKey: 'project_id', as: 'chatRooms' });
ChatRoom.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

ChatRoom.hasMany(ChatRoomMember, { foreignKey: 'chat_room_id', as: 'members' });
ChatRoomMember.belongsTo(ChatRoom, { foreignKey: 'chat_room_id', as: 'chatRoom' });

User.hasMany(ChatRoomMember, { foreignKey: 'user_id', as: 'chatRoomMemberships' });
ChatRoomMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Many-to-many: ChatRoom <-> User through ChatRoomMember
ChatRoom.belongsToMany(User, { through: ChatRoomMember, foreignKey: 'chat_room_id', otherKey: 'user_id', as: 'participants' });
User.belongsToMany(ChatRoom, { through: ChatRoomMember, foreignKey: 'user_id', otherKey: 'chat_room_id', as: 'chatRooms' });

// ── Messages ─────────────────────────────────────────────────────
ChatRoom.hasMany(Message, { foreignKey: 'chat_room_id', as: 'messages' });
Message.belongsTo(ChatRoom, { foreignKey: 'chat_room_id', as: 'chatRoom' });

User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });
// Legacy associations (receiver_id still in DB until migration runs)
User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiver_id', as: 'receiver' });
// ── MessageReads ─────────────────────────────────────────────────
Message.hasMany(MessageRead, { foreignKey: 'message_id', as: 'reads' });
MessageRead.belongsTo(Message, { foreignKey: 'message_id', as: 'message' });

User.hasMany(MessageRead, { foreignKey: 'user_id', as: 'messageReads' });
MessageRead.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ── Sync ─────────────────────────────────────────────────────────
const syncDatabase = async () => {
  try {
    // Creates tables that do not yet exist; does not modify existing ones.
    // Run migrations/refactor_schema_v2.sql for structural changes on existing databases.
    await sequelize.sync();

    // Ensure notification_settings table exists with correct schema
    try {
      await sequelize.query('DROP TABLE IF EXISTS notification_settings;');
      await sequelize.query(`CREATE TABLE IF NOT EXISTS notification_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        interval_value INTEGER NOT NULL DEFAULT 3,
        interval_unit TEXT NOT NULL DEFAULT 'days',
        is_enabled INTEGER DEFAULT 0,
        last_auto_sent DATETIME,
        updated_by INTEGER,
        created_at DATETIME,
        updated_at DATETIME
      );`);
    } catch (e) {}

    console.log('✅ All models synced with database');
  } catch (error) {
    console.error('❌ Error syncing database:', error);
  }
};

export {
  sequelize,
  User,
  Project,
  Report,
  ProjectReview,
  ReportReview,
  RoleRequest,
  Message,
  Notification,
  NotificationSetting,
  ProjectMember,
  ChatRoom,
  ChatRoomMember,
  MessageRead,
  syncDatabase,
};

