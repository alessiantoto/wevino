import { NextResponse } from "next/server";
import { resend } from "@/lib/resend-service";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";

type AlertLang = "fr" | "nl" | "en" | "de";

function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const ERRORS: Record<
  AlertLang,
  { rateLimit: string; invalidEmail: string; missingWine: string }
> = {
  fr: {
    rateLimit: "Trop de demandes envoyées. Veuillez réessayer dans quelques minutes.",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    missingWine: "Cuvée non identifiée.",
  },
  nl: {
    rateLimit: "Te veel aanvragen verzonden. Probeer het over enkele minuten opnieuw.",
    invalidEmail: "Gelieve een geldig e-mailadres in te voeren.",
    missingWine: "Wijn niet gevonden.",
  },
  en: {
    rateLimit: "Too many requests submitted. Please try again in a few minutes.",
    invalidEmail: "Please enter a valid email address.",
    missingWine: "Wine reference is missing.",
  },
  de: {
    rateLimit: "Zu viele Anfragen gesendet. Bitte versuchen Sie es in wenigen Minuten erneut.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    missingWine: "Weinreferenz nicht gefunden.",
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawLang = String(body.lang || "fr").toLowerCase();
    const lang: AlertLang =
      rawLang === "nl" || rawLang === "en" || rawLang === "de" ? rawLang : "fr";
    const errCopy = ERRORS[lang];

    const ip = getClientIp(req);
    const { allowed, retryAfter } = await checkRateLimit(
      rateLimiters.newsletter,
      ip,
      "newsletter"
    );
    if (!allowed) {
      return NextResponse.json(
        { error: errCopy.rateLimit, retryAfter },
        { status: 429 }
      );
    }

    const email = String(body.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 150);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: errCopy.invalidEmail }, { status: 400 });
    }

    const wineSlug = escapeHtml(String(body.wineSlug || "").trim()).slice(0, 160);
    const wineName = escapeHtml(String(body.wineName || "").trim()).slice(0, 200);

    if (!wineSlug && !wineName) {
      return NextResponse.json({ error: errCopy.missingWine }, { status: 400 });
    }

    const displayWine = wineName || wineSlug;

    // Persist alert request in contact_messages (graceful when local env vars aren't set)
    if (isSupabaseAdminConfigured) {
      try {
        const { error: dbError } = await supabaseAdmin
          .from("contact_messages")
          .insert([
            {
              name: `Alerte Réassort · ${displayWine}`.slice(0, 120),
              email,
              message: [
                "[Alerte Réassort / Allocation WeVino]",
                `Langue: ${lang.toUpperCase()}`,
                `Cuvée: ${displayWine}`,
                `Slug: ${wineSlug || "-"}`,
                `E-mail client: ${email}`,
              ].join("\n"),
            },
          ]);
        if (dbError) {
          console.error("WeVino alert DB insert error:", dbError);
        }
      } catch (dbErr) {
        console.error("WeVino alert DB exception:", dbErr);
      }
    }

    // Dispatch notification email
    const biz = await getWeVinoFullConfig();
    try {
      const result = await resend.emails.send({
        from: formatSenderAddress(biz, "Alertes"),
        to: [biz.notificationEmail],
        reply_to: email,
        subject: `[Alerte Réassort ${biz.brandName}] ${displayWine} — ${email}`,
        html: `
          <div style="font-family:sans-serif;max-width:580px;margin:0 auto;color:#190D10;line-height:1.6;background:#FFFFFF;border:1px solid #E6DDD0;border-radius:16px;padding:24px;">
            <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#785719;font-weight:700;">
              WeVino · Alerte Réassort / Allocation
            </div>
            <h2 style="color:#5E1724;margin:6px 0 14px;">Nouvelle demande d'alerte cave</h2>
            <div style="background:#FAF6F0;border:1px solid #E6DDD0;border-radius:12px;padding:16px;font-size:14px;">
              <p style="margin:4px 0;"><strong>Cuvée :</strong> ${displayWine}</p>
              <p style="margin:4px 0;"><strong>Référence slug :</strong> <code>${wineSlug || "-"}</code></p>
              <p style="margin:4px 0;"><strong>E-mail client :</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
              <p style="margin:4px 0;"><strong>Langue :</strong> ${lang.toUpperCase()}</p>
            </div>
            <p style="font-size:12px;color:#66585B;margin-top:16px;margin-bottom:0;">
              WeVino · Liedekerke, Belgique
            </p>
          </div>
        `,
      });
      if (result.error) {
        console.error("WeVino alert email error:", result.error);
      }
    } catch (mailErr) {
      console.error("WeVino alert email exception:", mailErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("WeVino alert route error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
