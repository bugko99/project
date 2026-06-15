import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function addColumns() {
  const db = await open({
    filename: './backend/config/database.sqlite',
    driver: sqlite3.Database
  });

  try {
    await db.exec(`ALTER TABLE projects ADD COLUMN rejection_reason TEXT;`);
    console.log('✅ Added rejection_reason column');
  } catch (error) {
    console.log('ℹ️ rejection_reason column might already exist or error:', error.message);
  }

  try {
    await db.exec(`ALTER TABLE projects ADD COLUMN rejection_file TEXT;`);
    console.log('✅ Added rejection_file column');
  } catch (error) {
    console.log('ℹ️ rejection_file column might already exist or error:', error.message);
  }

  await db.close();
}

addColumns();
