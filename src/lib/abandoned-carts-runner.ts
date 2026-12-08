import { supabaseAdmin } from "@/lib/supabase-admin";
import { resolveItemImage } from "@/lib/product-images";
import { logEmailToDb, resend } from "@/lib/resend-service";
import { AbandonedCartEmail } from "@/components/email/AbandonedCartEmail";
import { getEmailTemplateServer } from "@/lib/email-templates-server";
import { ABANDONED_SUBJECTS, resolveEmailLocale, templateText } from "@/lib/email-i18n";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";

export interface ProcessAbandonedCartsSuccess {
  success: true;
  processed: number;
  emails24hSent: number;
  emails72hSent: number;
  totalSent: number;
  message: string;
}

const LOCK_KEY = "abandoned_carts_run_lock";
const LOCK_TTL_MS = 3 * 60 * 1000;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function prepareAbandonedEmailItems(rawItems: any[], locale: string = "fr"): any[] {
  const loc = ["fr", "nl", "en", "de"].includes(locale) ? locale : "fr";
  return (Array.isArray(rawItems) ? rawItems : [])
    .filter((i: any) => i && !i._recoveryMeta && (i.name || i.id || i.slug))
    .map((i: any) => {
      const name =
        typeof i.name === "object"
          ? i.name?.[loc] || i.name?.fr || i.name?.en || i.name?.nl || i.name?.de || "Wine"
          : i.name || "Wine";
      let image = i.image;
      if (!image || !String(image).startsWith("http")) {
        image = resolveItemImage({ ...i, name });
      }
      return {
        ...i,
        name,
        image,
      };
    });
}

async function acquireRunLock(): Promise<boolean> {
  try {
    const { data: existing } = await supabaseAdmin
      .from("store_settings")
      .select("value")
      .eq("key", LOCK_KEY)
      .maybeSingle();

    const lockedUntil = Number(existing?.value?.lockedUntil || 0);
    if (lockedUntil > Date.now()) {
      return false;
    }

    await supabaseAdmin.from("store_settings").upsert({
      key: LOCK_KEY,
      value: { lockedUntil: Date.now() + LOCK_TTL_MS, startedAt: new Date().toISOString() },
      updated_at: new Date().toISOString(),
    });
    return true;
  } catch {
    return true;
  }
}

async function releaseRunLock(): Promise<void> {
  try {
    await supabaseAdmin.from("store_settings").upsert({
      key: LOCK_KEY,
      value: { lockedUntil: 0, releasedAt: new Date().toISOString() },
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Ignore lock cleanup errors
  }
}

/**
 * Server-only automated abandoned cart email recovery runner (for CRON & authenticated admin action).
 * Hardened with distributed lock, per-email deduplication, email_logs checks, and Resend rate limiting.
 */
export async function runAbandonedCartsCron(): Promise<ProcessAbandonedCartsSuccess> {
  const gotLock = await acquireRunLock();
  if (!gotLock) {
    return {
      success: true,
      processed: 0,
      emails24hSent: 0,
      emails72hSent: 0,
      totalSent: 0,
      message: "Abandoned carts runner already in progress (locked).",
    };
  }

  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const { data: setting72h } = await supabaseAdmin
      .from("store_settings")
      .select("value")
      .eq("key", "abandoned_72h_coupon")
      .maybeSingle();

    const rawCoupon72h = String(setting72h?.value || "").trim().toUpperCase();
    let validCouponCode72h: string | undefined;
    let couponValue72h = 0;
    if (rawCoupon72h) {
      const { data: couponData } = await supabaseAdmin
        .from("coupons")
        .select("code, value, type, is_active, starts_at, expires_at, usage_limit, used_count")
        .ilike("code", rawCoupon72h)
        .maybeSingle();

      const nowIso = now.toISOString();
      const couponValid =
        Boolean(couponData && couponData.is_active) &&
        (!couponData?.starts_at || new Date(couponData.starts_at).toISOString() <= nowIso) &&
        (!couponData?.expires_at || new Date(couponData.expires_at).toISOString() >= nowIso) &&
        (!couponData?.usage_limit || Number(couponData.used_count ?? 0) < Number(couponData.usage_limit));

      if (couponValid && couponData) {
        validCouponCode72h = couponData.code;
        couponValue72h = Number(couponData.value) || 0;
      }
    }

    const template24h = (await getEmailTemplateServer("abandoned_24h")) || {
      id: "abandoned_24h",
      name: "Abandoned Cart (24 Hours)",
      subject_fr: "Vos vins WeVino sont toujours réservés !",
      subject_nl: "Uw WeVino-wijnen staan nog voor u gereserveerd!",
      subject_en: "Your WeVino wines are still reserved!",
      subject_de: "Ihre WeVino-Weine sind noch für Sie reserviert!",
      heading_fr: "Votre sélection vous attend !",
      heading_nl: "Uw wijnselectie wacht op u!",
      heading_en: "Your selection is waiting for you!",
      heading_de: "Ihre Weinauswahl wartet auf Sie!",
      body_fr:
        "Nous avons remarqué que vous avez laissé des bouteilles dans votre panier. Les allocations sont limitées, mais votre sélection est toujours réservée.",
      body_nl:
        "U heeft nog flessen in uw winkelmandje laten staan. Onze allocaties zijn beperkt, maar uw selectie blijft even gereserveerd.",
      body_en:
        "We noticed you left bottles in your cart. Allocations are limited, but your selection is still reserved.",
      body_de:
        "Sie haben noch Flaschen in Ihrem Warenkorb gelassen. Unsere Kontingente sind begrenzt, Ihre Auswahl bleibt jedoch vorerst reserviert.",
      cta_fr: "Finaliser la commande",
      cta_nl: "Bestelling afronden",
      cta_en: "Complete Order",
      cta_de: "Bestellung abschließen",
    };

    const template72h = (await getEmailTemplateServer("abandoned_72h")) || {
      id: "abandoned_72h",
      name: "Abandoned Cart (72 Hours + Discount)",
      subject_fr: "Dernière chance ! Une remise spéciale sur votre panier WeVino",
      subject_nl: "Laatste kans! Een speciale korting op uw WeVino-mandje",
      subject_en: "Last chance! Special discount for your WeVino cart",
      subject_de: "Letzte Chance! Ein besonderer Vorteil für Ihren WeVino-Warenkorb",
      heading_fr: "Offre spéciale pour vous !",
      heading_nl: "Speciale aanbieding voor u!",
      heading_en: "Special Offer For You!",
      heading_de: "Exklusives Angebot für Sie!",
      body_fr:
        "Pour que vous puissiez découvrir nos cuvées, nous avons préparé un code promo exclusif applicable lors de votre commande.",
      body_nl:
        "Om u kennis te laten maken met onze wijnen, hebben wij een exclusieve kortingscode voor uw bestelling klaargezet.",
      body_en:
        "Because we want you to enjoy our wines, we prepared an exclusive discount code for your order.",
      body_de:
        "Damit Sie unsere Cuvées entdecken können, haben wir einen exklusiven Vorteilscode für Ihre Bestellung vorbereitet.",
      cta_fr: "Profiter de la remise",
      cta_nl: "Korting gebruiken",
      cta_en: "Claim Discount",
      cta_de: "Vorteil einlösen",
    };

    const biz = await getWeVinoFullConfig();
    const siteUrl = biz.siteUrl;
    const fromAddress = formatSenderAddress(biz);

    const { data: sessions, error } = await supabaseAdmin
      .from("checkout_sessions")
      .select("id, email, first_name, phone, currency, locale, items, recovery_emails_sent, created_at, updated_at")
      .eq("status", "initiated")
      .lte("updated_at", twentyFourHoursAgo.toISOString())
      .gte("created_at", fourteenDaysAgo.toISOString())
      .order("updated_at", { ascending: false })
      .limit(150);

    if (error) throw error;
    if (!sessions || sessions.length === 0) {
      return {
        success: true,
        processed: 0,
        emails24hSent: 0,
        emails72hSent: 0,
        totalSent: 0,
        message: "No eligible abandoned carts found.",
      };
    }

    // Group sibling sessions by normalized email so a single shopper never receives duplicate emails
    const sessionsByEmail = new Map<string, any[]>();
    for (const s of sessions) {
      const emailNorm = String(s.email || "").trim().toLowerCase();
      if (!emailNorm || !emailNorm.includes("@")) continue;
      const list = sessionsByEmail.get(emailNorm) || [];
      list.push(s);
      sessionsByEmail.set(emailNorm, list);
    }

    const uniqueEmails = Array.from(sessionsByEmail.keys());

    const [{ data: unsubRows }, { data: allOrders }, { data: completedSessions }, { data: recentLogs }] =
      await Promise.all([
        uniqueEmails.length > 0
          ? supabaseAdmin
              .from("unsubscribed_emails")
              .select("email, marketing")
              .in("email", uniqueEmails)
          : Promise.resolve({ data: [] as any[] }),
        supabaseAdmin
          .from("orders")
          .select("customer_email, customer_phone, created_at, status, payment_method, payment_status")
          .gte("created_at", fourteenDaysAgo.toISOString())
          .limit(3000),
        uniqueEmails.length > 0
          ? supabaseAdmin
              .from("checkout_sessions")
              .select("email, created_at")
              .in("email", uniqueEmails)
              .in("status", ["completed", "recovered"])
              .gte("created_at", fourteenDaysAgo.toISOString())
          : Promise.resolve({ data: [] as any[] }),
        uniqueEmails.length > 0
          ? supabaseAdmin
              .from("email_logs")
              .select("recipient, type, status, created_at")
              .in("recipient", uniqueEmails)
              .in("type", ["abandoned-24h", "abandoned-72h"])
              .eq("status", "sent")
              .gte("created_at", fourteenDaysAgo.toISOString())
          : Promise.resolve({ data: [] as any[] }),
      ]);

    const unsubscribedSet = new Set(
      (unsubRows || [])
        .filter((r: any) => r.marketing === false && r.email)
        .map((r: any) => String(r.email).toLowerCase().trim())
    );

    const { signScopedToken } = await import("@/lib/security");

    let emails24hSent = 0;
    let emails72hSent = 0;

    for (const [emailObj, groupSessions] of sessionsByEmail.entries()) {
      if (unsubscribedSet.has(emailObj)) continue;

      // Newest session represents the customer's latest cart items
      const primarySession = groupSessions[0];
      const earliestSessionTime = Math.min(
        ...groupSessions.map((s) => new Date(s.created_at).getTime())
      );

      const phones = groupSessions
        .map((s) => String(s.phone || "").replace(/[^0-9]/g, ""))
        .filter((p) => p.length >= 8);

      const hasOrder = (allOrders || []).some((o: any) => {
        const ordStatus = String(o.status || "").toLowerCase();
        const payMethod = String(o.payment_method || "").toLowerCase();
        const payStatus = String(o.payment_status || "").toLowerCase();
        if (ordStatus === "cancelled" || ordStatus === "failed" || ordStatus === "returned") {
          return false;
        }
        // Unpaid pending Mollie/Stripe orders represent failed/abandoned online checkouts, NOT placed orders
        if ((payMethod === "mollie" || payMethod === "stripe") && payStatus !== "paid") {
          return false;
        }
        const orderTime = new Date(o.created_at).getTime();
        const orderEmail = (o.customer_email || "").trim().toLowerCase();
        const orderPhone = (o.customer_phone || "").replace(/[^0-9]/g, "");
        const emailMatch = orderEmail === emailObj;
        const phoneMatch =
          orderPhone && phones.some((p) => orderPhone.includes(p.slice(-8)));
        return (emailMatch || phoneMatch) && orderTime >= earliestSessionTime - 120000;
      });

      const hasCompletedSession = (completedSessions || []).some((cs: any) => {
        const csEmail = String(cs.email || "").trim().toLowerCase();
        const csTime = new Date(cs.created_at).getTime();
        return csEmail === emailObj && csTime >= earliestSessionTime - 120000;
      });

      if (hasOrder || hasCompletedSession) {
        await supabaseAdmin
          .from("checkout_sessions")
          .update({ status: "recovered", updated_at: new Date().toISOString() })
          .in(
            "id",
            groupSessions.map((s) => s.id)
          );
        continue;
      }

      // Merge recovery history across all sibling sessions AND recent email_logs
      const mergedMeta: Record<string, any> = {};
      for (const s of groupSessions) {
        const rawItems = Array.isArray(s.items) ? s.items : [];
        const metaItem = rawItems.find((i: any) => i && i._recoveryMeta);
        Object.assign(mergedMeta, metaItem?._recoveryMeta || {}, s.recovery_emails_sent || {});
      }
      for (const log of recentLogs || []) {
        if (String(log.recipient || "").toLowerCase().trim() !== emailObj) continue;
        if (log.type === "abandoned-24h") {
          mergedMeta["24h"] = true;
          mergedMeta["24h_at"] = mergedMeta["24h_at"] || log.created_at;
        }
        if (log.type === "abandoned-72h") {
          mergedMeta["72h"] = true;
          mergedMeta["72h_at"] = mergedMeta["72h_at"] || log.created_at;
        }
      }

      const lastActivityTime = new Date(primarySession.updated_at || primarySession.created_at).getTime();
      const hoursSincePrimary = (now.getTime() - lastActivityTime) / (1000 * 60 * 60);

      let templateToUse = null;
      let emailType: "24h" | "72h" | "" = "";

      if (hoursSincePrimary >= 72 && !mergedMeta["72h"]) {
        if (mergedMeta["24h_at"]) {
          const hoursSince24h =
            (now.getTime() - new Date(mergedMeta["24h_at"]).getTime()) / (1000 * 60 * 60);
          if (hoursSince24h < 24) continue;
        }
        templateToUse = template72h;
        emailType = "72h";
      } else if (hoursSincePrimary >= 24 && hoursSincePrimary < 72 && !mergedMeta["24h"]) {
        templateToUse = template24h;
        emailType = "24h";
      }

      if (!templateToUse || !emailType) continue;

      const rawItems = Array.isArray(primarySession.items) ? primarySession.items : [];
      const locale = resolveEmailLocale(primarySession.locale);
      const emailItems = prepareAbandonedEmailItems(rawItems, locale);
      if (emailItems.length === 0) continue;

      const customerName = primarySession.first_name || "Friend";
      const currency = primarySession.currency || "EUR";
      const sig = signScopedToken("abandoned-cart", String(primarySession.id));
      const localePrefix = locale === "fr" ? "" : `/${locale}`;
      const finalCartUrl = `${siteUrl}${localePrefix}/checkout?session=${encodeURIComponent(primarySession.id)}&t=${encodeURIComponent(sig)}`;

      const templateKey = emailType === "72h" ? "abandoned_72h" : "abandoned_24h";
      const logTemplateId = emailType === "72h" ? "abandoned-72h" : "abandoned-24h";
      const rawSubject = templateText(templateToUse as any, "subject", locale);
      const fallbackSubject = ABANDONED_SUBJECTS[templateKey][locale];
      const subject = (rawSubject || fallbackSubject).replace(
        /\{\{name\}\}/gi,
        customerName.split(" ")[0]
      );

      try {
        const sendRes = await resend.emails.send({
          from: fromAddress,
          reply_to: biz.replyToEmail,
          to: emailObj,
          subject,
          react: AbandonedCartEmail({
            customerName,
            items: emailItems,
            locale,
            cartUrl: finalCartUrl,
            templateData: templateToUse as any,
            baseUrl: siteUrl,
            userEmail: emailObj,
            couponCode: emailType === "72h" ? validCouponCode72h : undefined,
            couponValue: emailType === "72h" ? couponValue72h : undefined,
            currency,
          } as any) as any,
        });

        if (sendRes.error) {
          await logEmailToDb(
            emailObj,
            subject,
            logTemplateId,
            "failed",
            sendRes.error.message || "Resend error",
            { sessionId: primarySession.id }
          );
          continue;
        }

        await logEmailToDb(emailObj, subject, logTemplateId, "sent", null, {
          sessionId: primarySession.id,
          couponCode: emailType === "72h" ? validCouponCode72h : undefined,
        });

        const updatedMeta = {
          ...mergedMeta,
          [emailType]: true,
          [`${emailType}_at`]: new Date().toISOString(),
        };
        const sequenceCompleted = Boolean(updatedMeta["24h"] && updatedMeta["72h"]);

        // Mark all sibling sessions for this email so none re-trigger
        await Promise.all(
          groupSessions.map((s) => {
            const sRaw = Array.isArray(s.items) ? s.items : [];
            const sNewItems = [
              ...sRaw.filter((i: any) => !i._recoveryMeta),
              { _recoveryMeta: updatedMeta },
            ];
            return supabaseAdmin
              .from("checkout_sessions")
              .update({
                ...(sequenceCompleted ? { status: "abandoned" } : {}),
                recovery_emails_sent: updatedMeta,
                items: sNewItems,
                updated_at: new Date().toISOString(),
              })
              .eq("id", s.id);
          })
        );

        if (emailType === "24h") emails24hSent++;
        if (emailType === "72h") emails72hSent++;

        // Respect Resend 2 req/sec limit
        await delay(600);
      } catch (emailErr: any) {
        console.error(
          `❌ [AUTOMATED CRON] Failed to send ${emailType} email to ${emailObj}:`,
          emailErr
        );
        await logEmailToDb(
          emailObj,
          subject,
          logTemplateId,
          "failed",
          emailErr?.message || "Send failed",
          { sessionId: primarySession.id }
        ).catch(() => {});
      }
    }

    return {
      success: true,
      processed: uniqueEmails.length,
      emails24hSent,
      emails72hSent,
      totalSent: emails24hSent + emails72hSent,
      message: `Automated check scanned ${uniqueEmails.length} unique shoppers (${sessions.length} sessions): ${emails24hSent} 24h reminders and ${emails72hSent} 72h offers sent.`,
    };
  } finally {
    await releaseRunLock();
  }
}
