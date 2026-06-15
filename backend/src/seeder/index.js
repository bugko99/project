import { syncDatabase } from '../model/index.js';
import seedUsers from './userSeeder.js';
import seedProjects from './projectSeeder.js';

const runSeeders = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Sync database first
    await syncDatabase();
    
    // Run seeders in order
    await seedUsers();
    await seedProjects();
    
    console.log('✅ All seeders completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error running seeders:', error);
    process.exit(1);
  }
};

runSeeders();
