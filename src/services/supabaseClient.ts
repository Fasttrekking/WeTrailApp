import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const API_MODE: 'mock' | 'supabase' =
  import.meta.env.VITE_API_MODE === 'supabase' ? 'supabase' : 'mock';

function sanitizeSupabaseUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  // Auto-strip accidental /rest/v1/ or trailing slashes
  return trimmed.replace(/\/(rest|auth)\/v1\/?.*$/i, '').replace(/\/+$/, '');
}

const supabaseUrl = sanitizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const supabaseAnonKey = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim();

let client: SupabaseClient | null = null;
let initError: string | null = null;

if (API_MODE === 'supabase') {
  if (!supabaseUrl || !supabaseAnonKey) {
    initError =
      'חסרים משתני סביבה ב-Vercel (VITE_SUPABASE_URL או VITE_SUPABASE_ANON_KEY). יש להגדיר ולבצע Redeploy.';
  } else {
    try {
      client = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
    } catch (err) {
      initError = `כתובת Supabase אינה תקינה (${String(err)})`;
    }
  }
}

export const supabase: SupabaseClient | null = client;
export const supabaseInitError: string | null = initError;
