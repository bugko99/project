import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const MessageRead = sequelize.define('MessageRead', {
  message_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'messages', key: 'message_id' },
  },
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'users', key: 'user_id' },
  },
  read_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'message_reads',
  timestamps: false,
});

export default MessageRead;
