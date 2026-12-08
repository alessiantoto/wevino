"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { sendBroadcastBatch } from "@/lib/resend-service";

interface CampaignFormData {
  subject: string;
  title: string;
  message: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
  segment: 'subscribers' | 'customers' | 'test' | 'custom';
  customRecipients?: string[];
}

/**
 * SEND MARKETING CAMPAIGN
 * Logic for fetching recipients and distributing broadcast emails.
 */
export async function sendMarketingCampaign(data: CampaignFormData) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  console.log(`📣 [ADMIN MARKETING] Starting campaign: ${data.subject} to ${data.segment}`);

  try {
    let recipients: string[] = [];

    // 1. DETERMINE RECIPIENTS (always normalized lowercase & deduplicated)
    if (data.segment === 'test') {
      const { getNotificationEmail } = await import('@/lib/settings');
      const notificationEmail = await getNotificationEmail();
      recipients = [notificationEmail];
    } else if (data.segment === 'custom') {
      recipients = data.customRecipients || [];
    } else if (data.segment === 'subscribers') {
      const { data: subs } = await supabaseAdmin
        .from('subscribers')
        .select('email')
        .eq('is_active', true);
      recipients = subs?.map(s => s.email) || [];
    } else if (data.segment === 'customers') {
      const { data: orders } = await supabaseAdmin
        .from('orders')
        .select('customer_email');
      recipients = orders?.map(o => o.customer_email) || [];
    }

    recipients = Array.from(
      new Set(
        recipients
          .map((e) => String(e || '').trim().toLowerCase())
          .filter((e) => e.includes('@'))
      )
    );

    // 2. FILTER UNSUBSCRIBED EMAILS (case-insensitive)
    if (recipients.length > 0) {
      const { data: unsubscribed } = await supabaseAdmin
        .from('unsubscribed_emails')
        .select('email')
        .eq('marketing', false)
        .in('email', recipients);

      if (unsubscribed && unsubscribed.length > 0) {
        const unsubSet = new Set(unsubscribed.map(u => String(u.email || '').trim().toLowerCase()));
        recipients = recipients.filter(email => !unsubSet.has(email));
        console.log(`🛡️ [ADMIN MARKETING] Filtered out ${unsubscribed.length} unsubscribed emails.`);
      }
    }

    if (recipients.length === 0) {
      return { success: false, error: "No valid recipients found (some may have unsubscribed)." };
    }

    // 3. BATCH SENDING (Resend limit: ~100 per call for better deliverability)
    const BATCH_SIZE = 50;
    const batches = [];
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      batches.push(recipients.slice(i, i + BATCH_SIZE));
    }

    console.log(`📦 [ADMIN MARKETING] Sending in ${batches.length} batches...`);

    const results = [];
    for (const batch of batches) {
      const res = await sendBroadcastBatch(batch, data.subject, {
        title: data.title,
        message: data.message,
        ctaText: data.ctaText,
        ctaLink: data.ctaLink,
        imageUrl: data.imageUrl,
        locale: 'fr' // Default to FR for WeVino
      });
      results.push(res);
    }

    // 3. LOG TO DB
    await supabaseAdmin.from('email_broadcasts').insert({
      subject: data.subject,
      status: 'sent',
      sent_to: data.segment === 'subscribers' ? 'all_subscribers' : data.segment,
      image_url: data.imageUrl || null
    });

    return { 
      success: true, 
      recipientCount: recipients.length, 
      batchCount: batches.length 
    };

  } catch (error: any) {
    console.error("❌ [ADMIN MARKETING] Campaign Failed:", error);
    return { success: false, error: error.message || "Error sending campaign." };
  }
}

export async function uploadCampaignImage(formData: FormData) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const file = formData.get('file') as File;
  if (!file) {
    throw new Error('No file provided');
  }

  const { validateImageUpload } = await import('@/lib/security');
  const crypto = await import('crypto');
  const { ext, contentType } = validateImageUpload(file);
  const fileName = `${crypto.randomBytes(6).toString('hex')}_${Date.now()}.${ext}`;
  const filePath = `campaigns/${fileName}`;

  const { error } = await supabaseAdmin.storage
    .from('marketing')
    .upload(filePath, file, {
      contentType,
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    throw new Error(error.message);
  }

  const { data: publicUrlData } = supabaseAdmin.storage
    .from('marketing')
    .getPublicUrl(filePath);

  return { 
    success: true, 
    url: publicUrlData.publicUrl 
  };
}

export async function deleteMarketingCampaign(id: string, imageUrl?: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  // 1. Delete from DB
  const { error: dbError } = await supabaseAdmin
    .from('email_broadcasts')
    .delete()
    .eq('id', id);

  if (dbError) {
    console.error('Error deleting broadcast log:', dbError);
    throw new Error(dbError.message);
  }

  // 2. Delete from storage if exists
  if (imageUrl) {
    try {
      const urlParts = imageUrl.split('/public/marketing/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        
        const { error: storageError } = await supabaseAdmin.storage
          .from('marketing')
          .remove([filePath]);
          
        if (storageError) {
          console.error('Failed to delete campaign image from storage:', storageError);
        }
      }
    } catch (e) {
      console.error('Failed to parse image URL for deletion', e);
    }
  }

  return { success: true };
}

