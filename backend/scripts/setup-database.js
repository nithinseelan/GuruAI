import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  const pool = new Pool({
    host: process.env.DATABASE_HOST || 'localhost',
    port: process.env.DATABASE_PORT || 5432,
    database: process.env.DATABASE_NAME || 'guruai',
    user: process.env.DATABASE_USER || 'guruai_user',
    password: process.env.DATABASE_PASSWORD,
    ssl: false,
  });

  try {
    console.log('Setting up database...');
    
    // Read the setup SQL file
    const setupSqlPath = path.join(__dirname, '..', 'database', 'setup.sql');
    const setupSql = fs.readFileSync(setupSqlPath, 'utf8');
    
    // Execute the setup script
    await pool.query(setupSql);
    
    console.log('✅ Database setup completed successfully!');
    console.log('📊 Tables created: users, profiles, classes, sessions');
    console.log('🔧 Functions and triggers installed');
    console.log('📈 Indexes created for performance');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

setupDatabase();
