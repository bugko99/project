import bcrypt from 'bcryptjs';
import { User } from '../model/index.js';

const seedUsers = async () => {
  try {
    // Check if users already exist
    const existingUsers = await User.count();
    if (existingUsers > 0) {
      console.log('⚠️  Users already exist, skipping seeding');
      return;
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    await User.bulkCreate([
      {
        name: 'ผู้ดูแลระบบ',
        email: 'admin@example.com',
        password_hash: hashedPassword,
        role: 'Admin',
      },
      {
        name: 'นักวิจัย 1',
        email: 'researcher1@example.com',
        password_hash: hashedPassword,
        role: 'Researcher',
      },
      {
        name: 'นักวิจัย 2',
        email: 'researcher2@example.com',
        password_hash: hashedPassword,
        role: 'Researcher',
      },
      {
        name: 'ผู้ทรงคุณวุฒิ 1',
        email: 'expert1@example.com',
        password_hash: hashedPassword,
        role: 'Expert',
      },
      {
        name: 'ผู้ทรงคุณวุฒิ 2',
        email: 'expert2@example.com',
        password_hash: hashedPassword,
        role: 'Expert',
      },
    ]);

    console.log('✅ Users seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
};

export default seedUsers;
