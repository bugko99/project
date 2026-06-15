import { Sequelize } from 'sequelize';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './backend/database.sqlite',
  logging: false
});

async function upgradeMessagesTable() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');
    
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
    }

    // 3. Make receiver_id nullable
    // SQLite has limited support for ALTER COLUMN. 
    // We usually have to recreate table, but for now we might be able to get away with just using the column as is 
    // if we put a dummy user for group chat or just handle validation at application level.
    // However, let's see if we really need receiver_id nullable. 
    // For group chat, we can just strictly check type='group' and ignore receiver_id (or set it to 0 or sender_id).
    // Let's stick with ignoring it or setting to a placeholder on backend logic if checking constraints is hard.
    
    // Actually, let's try to remove NOT NULL constraint if possible, but standard Sequelize/SQLite approach is complex.
    // simpler approach: When type='group', set receiver_id = sender_id (self) or 0 (if FK allows, but FK usually enforces user existence).
    // Let's check if 0 is allowed. Usually not if user 0 doesn't exist.
    // A clean Hack: Use the Admin ID or Sender ID as receiver for group messages, but filter by type='group'.
    
    console.log('Schema update complete.');

  } catch (error) {
    console.error('Error updating schema:', error);
  }
}

upgradeMessagesTable();
