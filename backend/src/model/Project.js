import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Project = sequelize.define('Project', {
  project_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  project_name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  funding_source: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  funding_type: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: { isIn: [['SF', 'FF']] },
  },
  budget: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  file_path: { type: DataTypes.STRING, allowNull: true },
  rejection_reason: { type: DataTypes.TEXT, allowNull: true },
  rejection_file: { type: DataTypes.STRING, allowNull: true },
  status: {
    type: DataTypes.TEXT,
    defaultValue: 'pending',
    validate: { isIn: [['pending', 'approved', 'rejected', 'in_progress', 'completed', 'waiting_for_collection', 'collected']] },
  },
  collection_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  receive_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  deadline_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  researcher_edit_deadline: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  researcher_receive_deadline: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  expert_review_deadline: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notify_frequency_value: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  notify_frequency_unit: {
    type: DataTypes.TEXT,
    defaultValue: 'days',
    validate: { isIn: [['minutes', 'days', 'weeks', 'months']] },
  },
  last_notification_sent: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  researcher_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
}, {
  tableName: 'projects',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

// Associations are defined in model/index.js to avoid circular dependencies

export default Project;
