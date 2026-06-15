import { Sequelize } from 'sequelize';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});

async function upgradeMessagesTable() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database (backend/database.sqlite).');
    
    const queryInterface = sequelize.getQueryInterface();
    const tableInfo = await queryInterface.describeTable('messages');
    
    // 1. Add project_id column
    if (!tableInfo.project_id) {
        console.log('Adding project_id column...');
        await queryInterface.addColumn('messages', 'project_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'projects',
                key: 'project_id'
            }
        });
        console.log('✅ project_id added.');
    } else {
        console.log('project_id already exists.');
    }

    // 2. Add type column
    if (!tableInfo.type) {
        console.log('Adding type column...');
        await queryInterface.addColumn('messages', 'type', {
            type: Sequelize.STRING, // 'direct', 'group'
            defaultValue: 'direct',
            allowNull: true
        });
        console.log('✅ type added.');
    } else {
        console.log('type already exists.');
    }

    console.log('Schema update complete.');

  } catch (error) {
    console.error('Error updating schema:', error);
  }
}

upgradeMessagesTable();
