import { NextResponse } from "next/server";
import { resend } from "@/lib/resend-service";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function extractPaymentId(req: Request): Promise<string> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await req.json().catch(() => ({}));
    return typeof json?.id === "string" ? json.id.trim() : "";
  }
  const text = await req.text().catch(() => "");
  const params = new URLSearchParams(text);
  return (params.get("id") || "").trim();
}

export async function POST(req: Request) {
  const apiKey = process.env.MOLLIE_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Online payments not yet activated" },
      { status: 501 }
    );
  }

  try {
    const paymentId = await extractPaymentId(req);
    if (!paymentId || !/^[a-zA-Z0-9_-]+$/.test(paymentId)) {
      return NextResponse.json({ error: "Missing or invalid payment id" }, { status: 400 });
    }

    const mollieRes = await fetch(
      `https://api.mollie.com/v2/payments/${encodeURIComponent(paymentId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    if (!mollieRes.ok) {
      console.error("Mollie webhook verification failed:", mollieRes.status, paymentId);
      return NextResponse.json({ error: "Payment verification failed" }, { status: 502 });
    }

    const payment = await mollieRes.json();
    const status = String(payment?.status || "unknown");
    const orderRef = escapeHtml(String(payment?.metadata?.orderRef || ""));
    const customerEmail = String(payment?.metadata?.email || "").trim();
    const customerName = escapeHtml(String(payment?.metadata?.fullName || ""));
    const customerLang = escapeHtml(String(payment?.metadata?.lang || "fr").toUpperCase());
    const isGift = Boolean(payment?.metadata?.isGift);
    const requestOwc = Boolean(payment?.metadata?.requestOwc);
    const giftMessage = escapeHtml(String(payment?.metadata?.giftMessage || ""));
    const amountValue = escapeHtml(String(payment?.amount?.value || ""));
    const amountCurrency = escapeHtml(String(payment?.amount?.currency || "EUR"));
    const method = escapeHtml(String(payment?.method || ""));

    try {
      await supabaseAdmin.from("contact_messages").insert([
        {
          name: customerName || "Mollie Webhook",
          email: customerEmail || "noreply@wevino.be",
          message: [
            `[Mollie Webhook ${orderRef || paymentId}]`,
            `Payment ID: ${paymentId}`,
            `Status: ${status}`,
            `Lang: ${customerLang}`,
            amountValue ? `Amount: ${amountValue} ${amountCurrency}` : "",
            method ? `Method: ${method}` : "",
            isGift ? "Option Cadeau: OUI (ne pas joindre les prix)" : "",
            giftMessage ? `Mot cadeau: ${giftMessage}` : "",
            requestOwc ? "Option OWC: OUI (caisse bois d'origine)" : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]);
    } catch (dbErr) {
      console.error("WeVino Mollie webhook DB log error:", dbErr);
    }

    if (status === "paid") {
      try {
        await resend.emails.send({
          from: "WeVino Commandes <noreply@wevino.be>",
          to: ["jdeweghe@wevino.be"],
          reply_to: customerEmail || "jdeweghe@wevino.be",
          subject: `Paiement confirmé Mollie ${orderRef || paymentId} — ${customerName || customerEmail || "Client"}`,
          html: `
            <div style="font-family:sans-serif;max-width:620px;margin:0 auto;color:#190D10;line-height:1.6;background:#FFFFFF;border:1px solid #E6DDD0;border-radius:16px;padding:24px;">
              <h2 style="color:#176B4A;margin-top:0;">Paiement en ligne confirmé (${orderRef || escapeHtml(paymentId)})</h2>
              <p style="margin:0 0 12px;">
                <strong>Référence commande :</strong> ${orderRef || "-"}<br/>
                <strong>ID Paiement Mollie :</strong> ${escapeHtml(paymentId)}<br/>
                <strong>Statut :</strong> ${escapeHtml(status)}<br/>
                <strong>Langue :</strong> ${customerLang}<br/>
                <strong>Montant :</strong> ${amountValue} ${amountCurrency}<br/>
                ${method ? `<strong>Méthode :</strong> ${method}<br/>` : ""}
                ${customerName ? `<strong>Client :</strong> ${customerName}<br/>` : ""}
                ${customerEmail ? `<strong>E-mail :</strong> ${escapeHtml(customerEmail)}<br/>` : ""}
                ${isGift ? `<strong>🎁 Commande cadeau :</strong> Ne pas joindre les prix<br/>` : ""}
                ${giftMessage ? `<strong>Mot cadeau :</strong> ${giftMessage}<br/>` : ""}
                ${requestOwc ? `<strong>🪵 Option OWC :</strong> Caisse bois d'origine demandée<br/>` : ""}
              </p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error("WeVino Mollie paid notification email error:", mailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("WeVino Mollie webhook error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
