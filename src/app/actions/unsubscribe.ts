'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';

export async function unsubscribeEmail(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin
      .from('unsubscribed_emails')
      .upsert({ email: email.toLowerCase().trim(), marketing: false });

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('Error unsubscribing:', err);
    return { success: false, error: err.message };
  }
}

export async function isUnsubscribed(email: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from('unsubscribed_emails')
      .select('marketing')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();
      
    if (error) throw error;
    if (data && data.marketing === false) {
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error checking unsubscribe status:', err);
    return false; // assume opt-in if error, or false to be safe. We assume false (not unsubscribed)
  }
}
