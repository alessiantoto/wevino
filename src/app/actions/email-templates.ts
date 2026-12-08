'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';

export interface EmailTemplate {
  id: string;
  name: string;
  subject_fr: string;
  subject_nl?: string;
  subject_en: string;
  subject_de?: string;
  heading_fr: string;
  heading_nl?: string;
  heading_en: string;
  heading_de?: string;
  body_fr: string;
  body_nl?: string;
  body_en: string;
  body_de?: string;
  cta_fr: string;
  cta_nl?: string;
  cta_en: string;
  cta_de?: string;
  updated_at?: string;
}

// Fetch all templates
export async function getEmailTemplates(): Promise<EmailTemplate[]> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('email_templates')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching email templates:', error);
    return [];
  }
  return data as EmailTemplate[];
}

// Fetch a single template (always enforces admin auth)
export async function getEmailTemplate(id: string): Promise<EmailTemplate | null> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('email_templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error(`Error fetching email template ${id}:`, error);
    return null;
  }
  return data as EmailTemplate;
}

// Update a template
export async function updateEmailTemplate(id: string, updates: Partial<EmailTemplate>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('email_templates')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating email template:', error);
    throw error;
  }
  return data;
}
