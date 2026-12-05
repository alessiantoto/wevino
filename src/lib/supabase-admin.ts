import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseAdminConfigured = Boolean(
  supabaseUrl &&
  supabaseServiceKey &&
  supabaseUrl.startsWith('http')
);

const createNoopAdmin = (): SupabaseClient =>
  new Proxy({} as SupabaseClient, {
    get() {
      return () => Promise.resolve({ data: null, error: new Error('Supabase admin not configured') });
    },
  });

export const supabaseAdmin: SupabaseClient = isSupabaseAdminConfigured
  ? createClient(supabaseUrl, supabaseServiceKey)
  : createNoopAdmin();
