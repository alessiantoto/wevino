"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendWelcomeEmail } from "@/lib/resend-service";
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from "@/lib/ratelimit";
import { headers } from "next/headers";

export async function subscribeToNewsletter(
  name: string | undefined,
  email: string,
  locale: "ro" | "en",
  source: string = "promo-popup",
  skipEmail: boolean = false
) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.newsletter, ip, 'newsletter');
    if (!allowed) {
      return { success: false, error: "Prea multe încercări. Te rugăm să aștepți câteva minute." };
    }

    const cleanEmail = (email || '').trim().toLowerCase().slice(0, 150);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: "Adresă de email invalidă." };
    }

    const displayName = (name?.trim() || 'Primera Top').slice(0, 80);
    console.log(`📩 [NEWSLETTER] New subscription attempt from ${source}: ${cleanEmail} (${displayName})`);

    let dbSuccess = false;

    // 1. Try to save to subscribers table
    try {
      const { data: existing } = await supabaseAdmin
        .from("subscribers")
        .select("source")
        .eq("email", cleanEmail)
        .maybeSingle();

      let finalSource = source;
      if (existing && existing.source) {
        const sources = new Set(existing.source.split(',').map((s: string) => s.trim()));
        sources.add(source);
        finalSource = Array.from(sources).join(', ');
      }

      const { error: dbError } = await supabaseAdmin
        .from("subscribers")
        .upsert(
          { 
            email: cleanEmail, 
            full_name: displayName, 
            locale, 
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
          message: `[Abonat Newsletter / Discount 5%] Sursa: ${source}, Limba: ${locale}`,
          status: 'unread'
        });
        console.log("✅ [NEWSLETTER ACTION] Saved subscriber lead to contact_messages as fallback.");
      } catch (fbErr: any) {
        console.error("⚠️ [NEWSLETTER ACTION] Fallback error:", fbErr?.message);
      }
    }

    // 3. Trigger Welcome Email via Resend
    if (!skipEmail) {
      console.log("📧 [NEWSLETTER ACTION] Triggering welcome email...");
      try {
        await sendWelcomeEmail(cleanEmail, displayName, locale);
        console.log("✅ [NEWSLETTER ACTION] Welcome email sent successfully.");
      } catch (emailErr: any) {
        console.error("⚠️ [NEWSLETTER ACTION] Email sending error:", emailErr);
      }
    }

    // Fetch dynamic coupon and PDF URL to return to client
    const { data: popupSetting } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'popup_config')
      .maybeSingle();

    const couponCode = popupSetting?.value?.coupon_code || 'PRIMERA5';
    const pdfUrl = popupSetting?.value?.pdf_url || '/guides/ghid-uleiuri-primera.pdf';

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

export async function unsubscribeFromNewsletter(email: string) {
  try {
    const cleanEmail = email.toLowerCase().trim();

    const { error: dbError } = await supabaseAdmin
      .from("subscribers")
      .update({ is_active: false })
      .eq("email", cleanEmail);

    if (dbError) {
      console.error("❌ [NEWSLETTER ACTION] Unsubscribe Error (subscribers):", dbError);
    }

    // Add to global blocklist for absolute certainty
    const { error: blockError } = await supabaseAdmin
      .from("unsubscribed_emails")
      .upsert({ email: cleanEmail, created_at: new Date().toISOString() }, { onConflict: "email" });

    if (blockError) {
      console.error("❌ [NEWSLETTER ACTION] Unsubscribe Error (blocklist):", blockError);
      return { success: false, error: "Eroare la adăugarea în lista de excluderi." };
    }
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Eroare necunoscută." };
  }
}
