import { supabaseAdmin } from '@/lib/supabase-admin';
import type { EmailTemplate } from '@/app/actions/email-templates';

/**
 * Server-only helper to load a single email template from Supabase for cron/email pipelines.
 * Never exposed as a Next.js Server Action.
 */
export async function getEmailTemplateServer(id: string): Promise<EmailTemplate | null> {
  const { data, error } = await supabaseAdmin
    .from('email_templates')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`Error fetching email template ${id}:`, error);
    return null;
  }
  return (data as EmailTemplate) || null;
}
