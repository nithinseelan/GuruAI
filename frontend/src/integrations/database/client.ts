// Self-hosted PostgreSQL database client
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// For self-hosted PostgreSQL, you can use Supabase client with your own database
// or switch to a different PostgreSQL client like 'pg' or 'postgres'

const DATABASE_URL = import.meta.env.VITE_DATABASE_URL;
const DATABASE_HOST = import.meta.env.VITE_DATABASE_HOST;
const DATABASE_PORT = import.meta.env.VITE_DATABASE_PORT;
const DATABASE_NAME = import.meta.env.VITE_DATABASE_NAME;
const DATABASE_USER = import.meta.env.VITE_DATABASE_USER;
const DATABASE_PASSWORD = import.meta.env.VITE_DATABASE_PASSWORD;

// If using Supabase client with self-hosted database
const SUPABASE_URL = DATABASE_URL || `http://${DATABASE_HOST}:${DATABASE_PORT}`;
const SUPABASE_ANON_KEY = import.meta.env.VITE_JWT_SECRET || 'your-anon-key';

// For now, we'll keep using Supabase client but point it to your self-hosted database
// You can replace this with a direct PostgreSQL client later
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public'
  }
});

// Alternative: Direct PostgreSQL client (uncomment if you want to use this instead)
/*
import postgres from 'postgres';

const sql = postgres({
  host: DATABASE_HOST,
  port: parseInt(DATABASE_PORT || '5432'),
  database: DATABASE_NAME,
  username: DATABASE_USER,
  password: DATABASE_PASSWORD,
  ssl: false, // Set to true for production with SSL
});

export { sql };
*/
