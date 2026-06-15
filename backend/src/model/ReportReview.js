import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Report from './Report.js';
import User from './User.js';

const ReportReview = sequelize.define('ReportReview', {
  review_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  report_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'reports',
      key: 'report_id',
    },
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
  comments: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  recommendation: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: { isIn: [['continue', 'revise', 'terminate']] },
  },
  file_path: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  reviewed_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'report_reviews',
  timestamps: false,
});

export default ReportReview;
