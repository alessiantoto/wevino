import { NextResponse } from "next/server";
import { resend } from "@/lib/resend-service";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";

function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

type SupportedLang = "fr" | "nl" | "en" | "de";

const ERRORS: Record<
  SupportedLang,
  { rateLimit: string; invalidEmail: string; missingFields: string; sendError: string }
> = {
  fr: {
    rateLimit: "Trop de demandes envoyées. Veuillez réessayer dans quelques minutes.",
    invalidEmail: "Adresse e-mail invalide.",
    missingFields: "Veuillez remplir tous les champs obligatoires.",
    sendError: "Erreur lors de l'envoi de votre demande. Veuillez réessayer.",
  },
  nl: {
    rateLimit: "Te veel aanvragen verzonden. Probeer het over enkele minuten opnieuw.",
    invalidEmail: "Ongeldig e-mailadres.",
    missingFields: "Gelieve alle verplichte velden in te vullen.",
    sendError: "Fout bij het verzenden van uw aanvraag. Probeer opnieuw.",
  },
  en: {
    rateLimit: "Too many requests submitted. Please try again in a few minutes.",
    invalidEmail: "Invalid email address.",
    missingFields: "Please complete all required fields.",
    sendError: "Error sending your request. Please try again.",
  },
  de: {
    rateLimit: "Zu viele Anfragen gesendet. Bitte versuchen Sie es in wenigen Minuten erneut.",
    invalidEmail: "Ungültige E-Mail-Adresse.",
    missingFields: "Bitte füllen Sie alle Pflichtfelder aus.",
    sendError: "Fehler beim Senden Ihrer Anfrage. Bitte versuchen Sie es erneut.",
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawLang = String(body.lang || "fr").toLowerCase();
    const lang: SupportedLang =
      rawLang === "nl" || rawLang === "en" || rawLang === "de" ? rawLang : "fr";
    const errCopy = ERRORS[lang];

    const ip = getClientIp(req);
    const { allowed, retryAfter } = await checkRateLimit(
      rateLimiters.contact,
      ip,
      "wevino-inquiry"
    );
    if (!allowed) {
      return NextResponse.json(
        { error: errCopy.rateLimit, retryAfter },
        { status: 429 }
      );
    }

    // Support flat WeVino payload, order-status lookup from /orders, and legacy { contactData, rows } payload
    const isContactForm = body.type === "contact";
    const isOrderStatus = body.type === "order-status";
    const rawContact = body.contactData || body;

    const cleanEmail = String(rawContact.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 150);
    if (!cleanEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return NextResponse.json({ error: errCopy.invalidEmail }, { status: 400 });
    }
    const safeEmail = escapeHtml(cleanEmail);

    const orderReference = escapeHtml(
      String(body.orderReference || body.orderNumber || body.orderId || "").trim()
    ).slice(0, 80);
    const rawName = escapeHtml(String(rawContact.name || "").trim()).slice(0, 100);
    const name = rawName || (isOrderStatus ? (orderReference || cleanEmail) : "");
    const company = escapeHtml(String(rawContact.company || "").trim()).slice(0, 120);
    const vatNumber = escapeHtml(String(rawContact.vatNumber || body.vatNumber || "").trim()).slice(0, 40);
    const phone = escapeHtml(String(rawContact.phone || "").trim()).slice(0, 35);
    const inquiryType = escapeHtml(String(body.inquiryType || "").trim()).slice(0, 80);
    const bottlesEstimate = escapeHtml(String(body.bottlesEstimate || "").trim()).slice(0, 60);
    const budgetEstimate = escapeHtml(String(body.budgetEstimate || "").trim()).slice(0, 60);
    const subject = escapeHtml(String(body.subject || "").trim()).slice(0, 140);
    const country = escapeHtml(String(body.country || "").trim()).slice(0, 80);
    const message = escapeHtml(String(rawContact.message || "").trim()).slice(0, 3000);

    if (isOrderStatus) {
      if (!orderReference && !message && !rawName) {
        return NextResponse.json({ error: errCopy.missingFields }, { status: 400 });
      }
    } else if (!name || (!isContactForm && !company) || (isContactForm && !message)) {
      return NextResponse.json({ error: errCopy.missingFields }, { status: 400 });
    }

    const legacyRows = Array.isArray(body.rows)
      ? body.rows.slice(0, 50).map((r: any) => ({
          productName: escapeHtml(String(r.productName || "Vin")).slice(0, 150),
          quantity: Math.max(1, Math.min(100000, Number(r.quantity) || 1)),
        }))
      : [];

    const dbSummaryLines = isOrderStatus
      ? [
          `[Suivi de Commande WeVino · ${lang.toUpperCase()}]`,
          orderReference ? `Référence commande: ${orderReference}` : "",
          subject ? `Sujet: ${subject}` : "",
          `Téléphone: ${phone || "-"}`,
          message ? `\nMessage:\n${message}` : "",
        ]
      : isContactForm
      ? [
          `[Contact WeVino · ${lang.toUpperCase()}]`,
          `Sujet: ${subject || "Message client"}`,
          country ? `Pays / Destination: ${country}` : "",
          bottlesEstimate ? `Bouteilles estimées: ${bottlesEstimate}` : "",
          `Téléphone: ${phone || "-"}`,
          "",
          message,
        ]
      : [
          `[Demande HoReCa / B2B WeVino · ${lang.toUpperCase()}]`,
          `Entreprise: ${company}`,
          vatNumber ? `N° TVA: ${vatNumber}` : "",
          inquiryType ? `Type: ${inquiryType}` : "",
          bottlesEstimate ? `Volume estimé: ${bottlesEstimate}` : "",
          budgetEstimate ? `Budget estimé: ${budgetEstimate}` : "",
          `Téléphone: ${phone || "-"}`,
          legacyRows.length > 0
            ? `\nSélection:\n${legacyRows
                .map((r: { productName: string; quantity: number }) => `- ${r.quantity}x ${r.productName}`)
                .join("\n")}`
            : "",
          message ? `\nNotes:\n${message}` : "",
        ];

    let dbSaved = false;
    try {
      const { error: dbError } = await supabaseAdmin.from("contact_messages").insert([
        {
          name,
          email: cleanEmail,
          message: dbSummaryLines.filter(Boolean).join("\n"),
        },
      ]);
      if (!dbError) {
        dbSaved = true;
      } else {
        console.error("Supabase insert error for WeVino inquiry:", dbError);
      }
    } catch (dbEx) {
      console.error("Supabase exception for WeVino inquiry:", dbEx);
    }

    const emailSubject = isOrderStatus
      ? `[WeVino Commande] ${orderReference || subject || "Suivi"} — ${name}`
      : isContactForm
      ? `[WeVino Contact] ${subject || "Message"} — ${name}`
      : `[WeVino B2B / HoReCa] ${company} — ${name}`;

    const rowsHtml =
      legacyRows.length > 0
        ? `
        <h3 style="color:#5E1724;margin-top:20px;">Sélection demandée</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          <thead>
            <tr style="background-color:#FAF6F0;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #ddd;">#</th>
              <th style="padding:10px;text-align:left;border-bottom:1px solid #ddd;">Cuvée</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #ddd;">Qté</th>
            </tr>
          </thead>
          <tbody>
            ${legacyRows
              .map(
                (r: { productName: string; quantity: number }, idx: number) => `
              <tr>
                <td style="padding:10px;border-bottom:1px solid #eee;">${idx + 1}</td>
                <td style="padding:10px;border-bottom:1px solid #eee;"><strong>${r.productName}</strong></td>
                <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${r.quantity}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
        : "";

    const biz = await getWeVinoFullConfig();

    const htmlContent = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#190D10;line-height:1.6;">
        <h2 style="color:#5E1724;margin-bottom:8px;">
          ${
            isOrderStatus
              ? `Demande de suivi de commande — ${escapeHtml(biz.brandName)}`
              : isContactForm
              ? `Nouveau message client — ${escapeHtml(biz.brandName)}`
              : `Nouvelle demande B2B / HoReCa — ${escapeHtml(biz.brandName)}`
          }
        </h2>
        <p style="font-size:13px;color:#5B4D50;margin-top:0;">
          Langue du visiteur : <strong>${lang.toUpperCase()}</strong>
        </p>

        <div style="background-color:#FAF6F0;padding:18px;border-radius:10px;border:1px solid #E6DDD0;margin:16px 0;">
          ${!isContactForm && !isOrderStatus ? `<p style="margin:4px 0;"><strong>Entreprise :</strong> ${company}</p>` : ""}
          ${orderReference ? `<p style="margin:4px 0;"><strong>Référence commande :</strong> ${orderReference}</p>` : ""}
          ${vatNumber ? `<p style="margin:4px 0;"><strong>N° TVA :</strong> ${vatNumber}</p>` : ""}
          ${inquiryType ? `<p style="margin:4px 0;"><strong>Objet :</strong> ${inquiryType}</p>` : ""}
          ${subject ? `<p style="margin:4px 0;"><strong>Sujet :</strong> ${subject}</p>` : ""}
          ${country ? `<p style="margin:4px 0;"><strong>Pays / Destination :</strong> ${country}</p>` : ""}
          ${bottlesEstimate ? `<p style="margin:4px 0;"><strong>Volume estimé :</strong> ${bottlesEstimate}</p>` : ""}
          ${budgetEstimate ? `<p style="margin:4px 0;"><strong>Budget estimé :</strong> ${budgetEstimate}</p>` : ""}
          <p style="margin:4px 0;"><strong>Contact :</strong> ${name}</p>
          <p style="margin:4px 0;"><strong>E-mail :</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p style="margin:4px 0;"><strong>Téléphone :</strong> ${phone || "-"}</p>
        </div>

        ${rowsHtml}

        ${
          message
            ? `<div style="background-color:#fff;padding:16px;border-left:4px solid #5E1724;border-top:1px solid #eee;border-right:1px solid #eee;border-bottom:1px solid #eee;white-space:pre-wrap;">${message}</div>`
            : ""
        }

        <hr style="border:0;border-top:1px solid #eee;margin:28px 0;" />
        <p style="font-size:12px;color:#777;">
          ${escapeHtml(`${biz.brandName} · ${biz.founderName} · ${biz.city} · ${biz.siteUrl.replace(/^https?:\/\//i, "")}`)}
        </p>
      </div>
    `;

    let mailSent = false;
    try {
      const result = await resend.emails.send({
        from: formatSenderAddress(biz),
        to: [biz.notificationEmail],
        reply_to: cleanEmail,
        subject: emailSubject,
        html: htmlContent,
      });
      if (!result.error) {
        mailSent = true;
      } else {
        console.error("Resend error for WeVino inquiry:", result.error);
      }
    } catch (mailErr) {
      console.error("Resend exception for WeVino inquiry:", mailErr);
    }

    if (!mailSent && !dbSaved) {
      return NextResponse.json({ error: errCopy.sendError }, { status: 500 });
    }

    return NextResponse.json({ ok: true, success: true });
  } catch (err) {
    console.error("WeVino HoReCa/Contact API error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
