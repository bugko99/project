import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// SQLite configuration
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || './database.sqlite',
  logging: false, // Disable SQL logging to see custom logs better
});

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ SQLite Database connected successfully');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

testConnection();

export default sequelize;
