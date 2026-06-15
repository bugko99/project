import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatRoom = sequelize.define('ChatRoom', {
  chat_room_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  project_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'projects', key: 'project_id' },
  },
  type: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { isIn: [['direct', 'group']] },
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'user_id' },
  },
}, {
  tableName: 'chat_rooms',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

export default ChatRoom;
