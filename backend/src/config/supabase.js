import { createClient } from '@supabase/supabase-js';
import { config } from './env.js';

let supabaseClient = null;

// Only initialize live client if valid Supabase URL is supplied
const isConfigured = config.supabaseUrl && !config.supabaseUrl.includes('mock.supabase.co');

if (isConfigured) {
  const keyToUse = config.supabaseServiceKey || config.supabaseAnonKey;
  supabaseClient = createClient(config.supabaseUrl, keyToUse, {
    auth: {
      persistSession: false,
    },
  });
  console.log('[Database] Connected to live Supabase client');
} else {
  console.log('[Database] Live Supabase URL not configured. Operating in high-reliability hybrid storage mode.');
}

export const supabase = supabaseClient;
export const isLiveSupabase = isConfigured;

