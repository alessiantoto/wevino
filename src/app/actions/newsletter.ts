"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendWelcomeEmail } from "@/lib/resend-service";
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from "@/lib/ratelimit";
import { headers } from "next/headers";

export async function subscribeToNewsletter(
  name: string | undefined,
  email: string,
  locale: "fr" | "nl" | "en" | "de" = "fr",
  source: string = "promo-popup",
  skipEmail: boolean = false
) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.newsletter, ip, 'newsletter');
    if (!allowed) {
      return { success: false, error: "Too many attempts. Please wait a few minutes." };
    }

    const cleanEmail = (email || '').trim().toLowerCase().slice(0, 150);
    if (!cleanEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return { success: false, error: "Invalid email address." };
    }

    const validLocale = (['fr', 'nl', 'en', 'de'].includes(locale) ? locale : 'fr') as "fr" | "nl" | "en" | "de";
    const safeSource = String(source || 'promo-popup').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'promo-popup';
    const displayName = (name?.trim() || 'WeVino').slice(0, 80);
    console.log(`📩 [NEWSLETTER] New subscription attempt from ${source}: ${cleanEmail} (${displayName})`);

    let dbSuccess = false;

    // 1. Try to save to subscribers table
    try {
      const { data: existing } = await supabaseAdmin
        .from("subscribers")
        .select("source")
        .eq("email", cleanEmail)
        .maybeSingle();

      let finalSource = safeSource;
      if (existing && existing.source) {
        const sources = new Set(existing.source.split(',').map((s: string) => s.trim()));
        sources.add(safeSource);
        finalSource = Array.from(sources).join(', ');
      }

      const { error: dbError } = await supabaseAdmin
        .from("subscribers")
        .upsert(
          { 
            email: cleanEmail, 
            full_name: displayName, 
            locale: validLocale, 
            source: finalSource,
            is_active: true,
            subscribed_at: new Date().toISOString()
          },
          { onConflict: "email" }
        );

      if (!dbError) {
        dbSuccess = true;
        console.log("✅ [NEWSLETTER ACTION] Successfully saved to subscribers table.");
        
        // Remove from unsubscribed_emails if opted back in
        await supabaseAdmin
          .from('unsubscribed_emails')
          .delete()
          .eq('email', cleanEmail);
      } else {
        console.warn("⚠️ [NEWSLETTER ACTION] subscribers table error:", dbError.message);
      }
    } catch (err: any) {
      console.warn("⚠️ [NEWSLETTER ACTION] Exception querying subscribers table:", err.message);
    }

    // 2. Fallback lead backup in contact_messages if subscribers table is missing
    if (!dbSuccess) {
      try {
        await supabaseAdmin.from('contact_messages').insert({
          name: displayName,
          email: cleanEmail,
          message: `[Newsletter Subscriber] Source: ${safeSource}, Language: ${validLocale}`,
          status: 'unread'
        });
        console.log("✅ [NEWSLETTER ACTION] Saved subscriber lead to contact_messages as fallback.");
      } catch (fbErr: any) {
        console.error("⚠️ [NEWSLETTER ACTION] Fallback error:", fbErr?.message);
      }
    }

    // 3. Fetch dynamic coupon and PDF URL before deciding whether to send welcome email
    const { data: popupSetting } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'popup_config')
      .maybeSingle();

    const couponCode = String(popupSetting?.value?.coupon_code || '').trim();
    const pdfUrl = popupSetting?.value?.pdf_url || '/api/wine-list';

    // 4. Trigger Welcome Email via Resend only if a coupon is configured
    if (!skipEmail && Boolean(couponCode)) {
      console.log("📧 [NEWSLETTER ACTION] Triggering welcome email...");
      try {
        await sendWelcomeEmail(cleanEmail, displayName, validLocale);
        console.log("✅ [NEWSLETTER ACTION] Welcome email sent successfully.");
      } catch (emailErr: any) {
        console.error("⚠️ [NEWSLETTER ACTION] Email sending error:", emailErr);
      }
    }

    return { 
      success: true,
      couponCode,
      pdfUrl
    };
  } catch (error: any) {
    console.error("❌ [NEWSLETTER ACTION] Failed:", error.message || error);
    return { success: false, error: error.message || "Something went wrong. Please try again." };
  }
}
