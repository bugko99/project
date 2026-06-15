import sequelize from './src/config/database.js';

const addColumn = async () => {
  try {
    await sequelize.query("ALTER TABLE report_reviews ADD COLUMN file_path VARCHAR(255);");
    console.log('✅ Column added successfully');
  } catch (error) {
    console.error('❌ Error adding column:', error);
  } finally {
    await sequelize.close();
  }
};

addColumn();
