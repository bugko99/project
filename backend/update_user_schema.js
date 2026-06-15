import sequelize from './src/config/database.js';

const updateSchema = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');

    const queryInterface = sequelize.getQueryInterface();
    const tableInfo = await queryInterface.describeTable('users');

    if (!tableInfo.affiliation) {
      await queryInterface.addColumn('users', 'affiliation', {
        type: 'VARCHAR(255)',
        allowNull: true,
      });
      console.log('Added affiliation column');
    }

    if (!tableInfo.bio) {
      await queryInterface.addColumn('users', 'bio', {
        type: 'TEXT',
        allowNull: true,
      });
      console.log('Added bio column');
    }

    if (!tableInfo.phone_number) {
      await queryInterface.addColumn('users', 'phone_number', {
        type: 'VARCHAR(255)',
        allowNull: true,
      });
      console.log('Added phone_number column');
    }

    console.log('Schema update completed.');
  } catch (error) {
    console.error('Unable to update schema:', error);
  } finally {
    await sequelize.close();
  }
};

updateSchema();
