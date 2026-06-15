import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const RoleRequest = sequelize.define('RoleRequest', {
  request_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
  requested_role: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { isIn: [['Researcher', 'Expert']] },
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: {
        args: [10, 2000],
        msg: 'เหตุผลต้องมีความยาวระหว่าง 10-2000 ตัวอักษร',
      },
    },
  },
  expertise: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'สำหรับผู้ขอเป็น Expert',
  },
  organization: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  supporting_documents: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'เก็บ path ของไฟล์ประกอบ (JSON array)',
  },
  status: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'pending',
    validate: { isIn: [['pending', 'approved', 'rejected']] },
  },
  admin_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
  admin_comment: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      notEmptyIfRejected(value) {
        if (this.status === 'rejected' && (!value || value.length < 20)) {
          throw new Error('กรุณาระบุเหตุผลในการปฏิเสธอย่างน้อย 20 ตัวอักษร');
        }
      },
    },
  },
  processed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'role_requests',
  timestamps: true,
  createdAt: 'requested_at',
  updatedAt: false,
});

export default RoleRequest;
