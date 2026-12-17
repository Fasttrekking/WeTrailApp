import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const API_MODE: 'mock' | 'supabase' =
  import.meta.env.VITE_API_MODE === 'supabase' ? 'supabase' : 'mock';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  API_MODE === 'supabase' && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;
