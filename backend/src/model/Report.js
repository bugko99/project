import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Project from './Project.js';
import User from './User.js';

const Report = sequelize.define('Report', {
  report_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  project_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'project_id',
    },
  },
  researcher_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id',
    },
  },
  period: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { isIn: [['6', '12']] },
  },
  file_path: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.TEXT,
    defaultValue: 'draft',
    validate: { isIn: [['draft', 'submitted', 'scheduled', 'reviewing', 'expert_approved', 'approved', 'rejected', 'cancelled']] },
  },
  presentation_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  submitted_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  productivity: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Research outputs/productivity details',
  },
  budget_request: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0,
    },
  },
  admin_comment: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'reports',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

// Associations are defined in model/index.js to avoid circular dependencies

export default Report;
