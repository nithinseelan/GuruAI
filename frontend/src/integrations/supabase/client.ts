// Database client - supports both Supabase and self-hosted PostgreSQL
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Check if using self-hosted database or Supabase
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_DATABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_JWT_SECRET;

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});