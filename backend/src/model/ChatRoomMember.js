import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatRoomMember = sequelize.define('ChatRoomMember', {
  chat_room_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'chat_rooms', key: 'chat_room_id' },
  },
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'users', key: 'user_id' },
  },
  joined_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'chat_room_members',
  timestamps: false,
});

export default ChatRoomMember;
