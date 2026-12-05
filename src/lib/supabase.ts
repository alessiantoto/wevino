import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http')
);

const createNoopClient = (): SupabaseClient =>
  new Proxy({} as SupabaseClient, {
    get() {
      return () => ({
        select: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: null, error: new Error('Supabase not configured') }), single: async () => ({ data: null, error: new Error('Supabase not configured') }) }) }) }),
      });
    },
  });

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createNoopClient();
