import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Project from './Project.js';
import User from './User.js';

const ProjectReview = sequelize.define('ProjectReview', {
  review_id: {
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
  reviewed_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'project_reviews',
  timestamps: false,
});

// Define associations
ProjectReview.belongsTo(Project, { foreignKey: 'project_id' });
ProjectReview.belongsTo(User, { foreignKey: 'expert_id', as: 'expert' });

export default ProjectReview;
