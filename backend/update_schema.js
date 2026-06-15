import { sequelize } from './src/model/index.js';

const updateSchema = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Database schema updated successfully');
  } catch (error) {
    console.error('❌ Error updating database schema:', error);
  } finally {
    await sequelize.close();
  }
};

updateSchema();
