
import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client initialization.
 * The environment variables SUPABASE_URL and SUPABASE_ANON_KEY 
 * are expected to be provided via process.env in this environment.
 */
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase configuration error: SUPABASE_URL or SUPABASE_ANON_KEY is missing from environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
