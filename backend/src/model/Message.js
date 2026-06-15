import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Message = sequelize.define('Message', {
  message_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  // New schema field (nullable until migration runs)
  chat_room_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'chat_rooms', key: 'chat_room_id' },
  },
  sender_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'user_id' },
  },
  // Legacy field – kept for backward compat while DB migration is pending
  receiver_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'users', key: 'user_id' },
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Legacy field
  type: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: 'direct',
  },
  // New schema field
  message_type: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: 'text',
  },
  file_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  file_name: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  file_type: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  project_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'projects', key: 'project_id' },
  },
  is_read: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'messages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

export default Message;
