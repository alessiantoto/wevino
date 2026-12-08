import { NextResponse } from "next/server";
import { resend, logEmailToDb } from "@/lib/resend-service";
import { completeCheckoutSession } from "@/lib/checkout-tracking-server";
import {
  claimCouponUsage,
  releaseCouponUsage,
  releaseOrderStock,
  type StockReservationItem,
} from "@/lib/wevino-stock-server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";
import {
  buildWeVinoCustomerOrderEmail,
  buildWeVinoMerchantOrderEmail,
  formatEurDisplay,
  generateWeVinoOrderPdfBytes,
  resolveOrderLang,
  type WeVinoOrderPdfItem,
} from "@/lib/wevino-invoice-pdf";

export const dynamic = "force-dynamic";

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

  const ip = getClientIp(req);
  const { allowed } = await checkRateLimit(rateLimiters.webhook, ip, "mollie-webhook");
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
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
    const rawOrderRef = String(payment?.metadata?.orderRef || "").trim();
    const mollieMethod = String(payment?.method || "").trim();
    const amountValue = String(payment?.amount?.value || "").trim();
    const amountCurrency = String(payment?.amount?.currency || "EUR").trim().toUpperCase();
    const metaEmail = String(payment?.metadata?.email || "").trim().toLowerCase();
    const metaName = String(payment?.metadata?.fullName || "").trim();
    const metaLang = resolveOrderLang(payment?.metadata?.lang);
    const biz = await getWeVinoFullConfig();

    let existingOrder: Record<string, unknown> | null = null;
    if (rawOrderRef && amountCurrency === "EUR") {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("payment_intent_id", rawOrderRef)
        .maybeSingle();
      existingOrder = (data as Record<string, unknown> | null) || null;
    }

    const carrierMeta = (existingOrder?.carrier_metadata || {}) as Record<string, unknown>;
    const orderMeta = (existingOrder?.metadata || {}) as Record<string, unknown>;
    const storedMollieId =
      typeof carrierMeta.mollie_id === "string"
        ? carrierMeta.mollie_id
        : typeof orderMeta.mollie_id === "string"
        ? orderMeta.mollie_id
        : undefined;
    const paidEur = Number(payment?.amount?.value);
    const expectedEur = Number(existingOrder?.total_amount);
    const idMatches = !storedMollieId || storedMollieId === paymentId;
    const amountMatches =
      status !== "paid" ||
      (Number.isFinite(paidEur) &&
        Number.isFinite(expectedEur) &&
        Math.abs(paidEur - expectedEur) < 0.02);

    // Idempotency guard: if order is already paid, ignore duplicate Mollie webhook retries
    if (existingOrder && existingOrder.payment_status === "paid" && status === "paid") {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    if (status === "paid" && existingOrder && idMatches && amountMatches) {
      // Atomic claim to guarantee two concurrent webhook calls never send duplicate emails
      const { data: claimedRows, error: claimErr } = await supabaseAdmin
        .from("orders")
        .update({
          payment_status: "paid",
          status: "processing",
          email_sent_at: existingOrder.email_sent_at || new Date().toISOString(),
          carrier_metadata: {
            ...carrierMeta,
            mollie_id: storedMollieId || paymentId,
            mollie_method: mollieMethod || carrierMeta.mollie_method || null,
            mollie_paid_at: payment?.paidAt || new Date().toISOString(),
          },
        })
        .eq("id", existingOrder.id)
        .neq("payment_status", "paid")
        .select("id");

      if (claimErr) {
        console.error("WeVino Mollie webhook order claim error:", claimErr);
      }

      if (!claimedRows || claimedRows.length === 0) {
        return NextResponse.json({ ok: true, deduplicated: true });
      }

      const lang = resolveOrderLang(existingOrder.locale || metaLang);
      const customerEmail = String(existingOrder.customer_email || metaEmail || "").trim().toLowerCase();
      const firstName = String(
        existingOrder.customer_firstname || metaName.split(" ")[0] || "Client"
      ).trim();
      const lastName = String(
        existingOrder.customer_lastname || metaName.split(" ").slice(1).join(" ") || ""
      ).trim();
      const phone = String(existingOrder.customer_phone || "").trim();
      const companyName = String(
        carrierMeta.companyName || orderMeta.companyName || existingOrder.addr_line2 || ""
      ).trim();
      const vatNumber = String(carrierMeta.vatNumber || orderMeta.vatNumber || "").trim();
      const receiveMethod: "delivery" | "pickup" =
        carrierMeta.receiveMethod === "pickup" ||
        existingOrder.shipping_type === "pudo" ||
        existingOrder.carrier_id === "pickup"
          ? "pickup"
          : "delivery";

      const billingStreet = String(
        carrierMeta.billingStreet || orderMeta.billingStreet || existingOrder.addr_line1 || ""
      ).trim();
      const billingPostalCode = String(
        carrierMeta.billingPostalCode || orderMeta.billingPostalCode || existingOrder.addr_zip || ""
      ).trim();
      const billingCity = String(
        carrierMeta.billingCity || orderMeta.billingCity || existingOrder.addr_city || ""
      ).trim();
      const billingCountry = String(
        carrierMeta.billingCountry || orderMeta.billingCountry || existingOrder.addr_country || "BE"
      ).trim();

      const deliveryStreet = String(existingOrder.addr_line1 || billingStreet).trim();
      const deliveryPostalCode = String(existingOrder.addr_zip || billingPostalCode).trim();
      const deliveryCity = String(existingOrder.addr_city || billingCity).trim();
      const deliveryCountry = String(existingOrder.addr_country || billingCountry).trim();

      const isGift = Boolean(existingOrder.gift_packaging || orderMeta.isGift || payment?.metadata?.isGift);
      const giftMessage = String(
        existingOrder.gift_message || orderMeta.giftMessage || payment?.metadata?.giftMessage || ""
      ).trim();
      const requestOwc = Boolean(
        carrierMeta.requestOwc || orderMeta.requestOwc || payment?.metadata?.requestOwc
      );
      const notes = String(existingOrder.notes || "").trim();
      const vatMode: "TVAC" | "HTVA" =
        carrierMeta.vatMode === "HTVA" || carrierMeta.vatMode === "excl" || orderMeta.vatMode === "HTVA"
          ? "HTVA"
          : "TVAC";

      const storedTotals = (carrierMeta.authTotals || {}) as Record<string, unknown>;
      const vatRatePercent = Number.isFinite(Number(storedTotals.vatRatePercent))
        ? Number(storedTotals.vatRatePercent)
        : biz.vatRatePercent || 21;
      const vatDivisor = 1 + vatRatePercent / 100;

      const subtotalInclEur = Number(
        storedTotals.subtotalInclEur ?? existingOrder.subtotal ?? 0
      );
      const subtotalExclEur = Number(
        storedTotals.subtotalExclEur ?? (subtotalInclEur / vatDivisor).toFixed(2)
      );
      const shippingInclEur = Number(
        storedTotals.shippingInclEur ?? existingOrder.shipping_amount ?? carrierMeta.shipping_cost ?? 0
      );
      const shippingExclEur = Number(
        storedTotals.shippingExclEur ?? (shippingInclEur / vatDivisor).toFixed(2)
      );
      const discountInclEur = Number(
        storedTotals.discountInclEur ?? existingOrder.discount_total ?? 0
      );
      const discountExclEur = Number(
        storedTotals.discountExclEur ?? (discountInclEur / vatDivisor).toFixed(2)
      );
      const couponId = String(storedTotals.couponId || existingOrder.coupon_id || "").trim();
      const couponCode = String(
        storedTotals.couponCode || carrierMeta.couponCode || orderMeta.couponCode || ""
      ).trim();
      const couponFreeShipping = Boolean(storedTotals.couponFreeShipping);
      const totalInclEur = Number(
        storedTotals.totalInclEur ?? existingOrder.total_amount ?? paidEur ?? 0
      );
      const totalExclEur = Number(
        storedTotals.totalExclEur ?? (totalInclEur / vatDivisor).toFixed(2)
      );
      const vatAmountEur = Number(
        storedTotals.vatAmountEur ?? (totalInclEur - totalExclEur).toFixed(2)
      );
      const parcelCount = Math.max(
        1,
        Number(storedTotals.parcelCount ?? carrierMeta.parcelCount ?? orderMeta.parcelCount ?? 1)
      );

      const subtotalFormatted =
        String(storedTotals.subtotalFormatted || "") ||
        formatEurDisplay(vatMode === "HTVA" ? subtotalExclEur : subtotalInclEur);
      const discountFormatted =
        String(storedTotals.discountFormatted || "") ||
        (discountInclEur > 0
          ? `-${formatEurDisplay(vatMode === "HTVA" ? discountExclEur : discountInclEur)}`
          : "");
      const shippingFormatted =
        String(storedTotals.shippingFormatted || "") ||
        (shippingInclEur === 0
          ? "€0,00"
          : formatEurDisplay(vatMode === "HTVA" ? shippingExclEur : shippingInclEur));
      const totalExclFormatted =
        String(storedTotals.totalExclFormatted || "") || formatEurDisplay(totalExclEur);
      const vatFormatted =
        String(storedTotals.vatFormatted || "") || formatEurDisplay(vatAmountEur);
      const totalFormatted =
        String(storedTotals.totalFormatted || "") || formatEurDisplay(totalInclEur);

      const rawOrderItems = Array.isArray(existingOrder.items)
        ? (existingOrder.items as Record<string, unknown>[])
        : [];
      const pdfItems: WeVinoOrderPdfItem[] = rawOrderItems.map((it) => {
        const qty = Math.max(1, Number(it.quantity) || 1);
        const unitIncl = Number(it.unitPriceInclEur ?? it.price ?? 0);
        const lineIncl = Number(it.lineInclEur ?? it.lineTotal ?? unitIncl * qty);
        const lineExcl = Number(it.lineExclEur ?? (lineIncl / vatDivisor).toFixed(2));
        const unitExcl = Number(it.unitPriceExclEur ?? (lineExcl / qty).toFixed(2));
        return {
          name: String(it.name || "Vin"),
          quantity: qty,
          unitPriceInclEur: unitIncl,
          unitPriceExclEur: unitExcl,
          lineInclEur: lineIncl,
          lineExclEur: lineExcl,
          vatRatePercent,
        };
      });

      const emailItems = rawOrderItems.map((it) => {
        const qty = Math.max(1, Number(it.quantity) || 1);
        const lineIncl = Number(it.lineInclEur ?? it.lineTotal ?? Number(it.price || 0) * qty);
        const lineExcl = Number(it.lineExclEur ?? (lineIncl / vatDivisor).toFixed(2));
        return {
          name: String(it.name || "Vin"),
          quantity: qty,
          lineTotalFormatted:
            String(it.lineTotalFormatted || "") ||
            formatEurDisplay(vatMode === "HTVA" ? lineExcl : lineIncl),
        };
      });

      let pdfBytes: Uint8Array | null = null;
      try {
        pdfBytes = await generateWeVinoOrderPdfBytes({
          orderRef: rawOrderRef,
          lang,
          dateIso: String(existingOrder.created_at || "") || new Date().toISOString(),
          firstName,
          lastName,
          email: customerEmail,
          phone,
          companyName,
          vatNumber,
          receiveMethod,
          country: billingCountry,
          street: billingStreet,
          postalCode: billingPostalCode,
          city: billingCity,
          deliveryCountry,
          deliveryStreet,
          deliveryPostalCode,
          deliveryCity,
          parcelCount,
          paymentMethod: "online",
          paymentStatus: "paid",
          molliePaymentId: paymentId,
          mollieMethod,
          vatMode,
          vatRatePercent,
          subtotalInclEur,
          subtotalExclEur,
          shippingInclEur,
          shippingExclEur,
          discountInclEur,
          discountExclEur,
          couponCode: couponCode || undefined,
          couponFreeShipping,
          totalExclEur,
          vatAmountEur,
          totalInclEur,
          subtotalFormatted,
          shippingFormatted,
          totalExclFormatted,
          vatFormatted,
          totalFormatted,
          isGift,
          giftMessage,
          requestOwc,
          notes,
          bceNumber: biz.bceNumber,
          iban: biz.sepaIban || undefined,
          bic: biz.sepaBic || undefined,
          beneficiary: biz.sepaBeneficiary || undefined,
          brandName: biz.brandName,
          founderName: biz.founderName,
          merchantStreet: biz.street,
          merchantPostalCode: biz.postalCode,
          merchantCity: biz.city,
          merchantCountry: biz.country,
          contactEmail: biz.contactEmail,
          merchantPhone: biz.phone,
          siteUrl: biz.siteUrl,
          items: pdfItems,
        });
      } catch (pdfErr) {
        console.error("WeVino Mollie paid PDF generation error:", pdfErr);
      }

      const pdfBuffer = pdfBytes ? Buffer.from(pdfBytes) : null;
      const pdfAttachments = pdfBuffer
        ? [{ filename: `WeVino-${rawOrderRef}.pdf`, content: pdfBuffer }]
        : undefined;

      const emailPayload = {
        stage: "paid_mollie" as const,
        orderRef: rawOrderRef,
        lang,
        biz,
        firstName,
        lastName,
        email: customerEmail,
        phone,
        companyName,
        vatNumber,
        street: billingStreet,
        postalCode: billingPostalCode,
        city: billingCity,
        country: billingCountry,
        receiveMethod,
        parcelCount,
        paymentMethod: "online" as const,
        molliePaymentId: paymentId,
        mollieMethod,
        vatMode,
        isGift,
        giftMessage,
        requestOwc,
        notes,
        items: emailItems,
        subtotalFormatted,
        discountFormatted: discountFormatted || undefined,
        couponCode: couponCode || undefined,
        shippingFormatted,
        totalExclFormatted,
        vatFormatted,
        totalFormatted,
      };

      const customerMail = buildWeVinoCustomerOrderEmail(emailPayload);
      const merchantMail = buildWeVinoMerchantOrderEmail(emailPayload);

      const paidTasks: Promise<unknown>[] = [
        supabaseAdmin.from("contact_messages").insert([
          {
            name: companyName ? `${firstName} ${lastName} (${companyName})` : `${firstName} ${lastName}`,
            email: customerEmail || biz.fromEmail,
            phone,
            subject: `Mollie Paid ${rawOrderRef}`,
            locale: lang,
            message: [
              `[Mollie Webhook PAID ${rawOrderRef}]`,
              `Payment ID: ${paymentId}`,
              `Method: ${mollieMethod || "-"}`,
              `Amount: ${amountValue} ${amountCurrency}`,
              couponCode ? `Code promo: ${couponCode}${discountFormatted ? ` (${discountFormatted})` : ""}` : "",
              companyName ? `Société: ${companyName}` : "",
              vatNumber ? `N° TVA: ${vatNumber}` : "",
              isGift ? "Option Cadeau: OUI (ne pas joindre les prix)" : "",
              giftMessage ? `Mot cadeau: ${giftMessage}` : "",
              requestOwc ? "Option OWC: OUI (caisse bois d'origine)" : "",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        ]) as unknown as Promise<unknown>,
        customerEmail
          ? resend.emails
              .send({
                from: formatSenderAddress(biz, "Commandes"),
                to: [customerEmail],
                reply_to: biz.replyToEmail,
                subject: customerMail.subject,
                attachments: pdfAttachments,
                html: customerMail.html,
              })
              .then(async (res) => {
                if (res.error) {
                  console.error("WeVino Mollie customer email rejected:", res.error);
                  await logEmailToDb(
                    customerEmail,
                    customerMail.subject,
                    "order-confirmation",
                    "failed",
                    res.error.message || "Resend error",
                    { orderRef: rawOrderRef, paymentId }
                  );
                } else {
                  await logEmailToDb(
                    customerEmail,
                    customerMail.subject,
                    "order-confirmation",
                    "sent",
                    null,
                    { orderRef: rawOrderRef, paymentId }
                  );
                }
              })
          : Promise.resolve(),
        resend.emails
          .send({
            from: formatSenderAddress(biz, "Commandes"),
            to: [biz.notificationEmail],
            reply_to: customerEmail || biz.replyToEmail,
            subject: merchantMail.subject,
            attachments: pdfAttachments,
            html: merchantMail.html,
          })
          .then((res) => {
            if (res.error) {
              console.error("WeVino Mollie merchant email rejected:", res.error);
            }
          }),
      ];

      if (couponId && carrierMeta.coupon_claimed !== true) {
        paidTasks.push(
          claimCouponUsage(couponId) as unknown as Promise<unknown>
        );
      }

      if (customerEmail || carrierMeta.restoredSessionId) {
        const restoredSid =
          typeof carrierMeta.restoredSessionId === "string"
            ? carrierMeta.restoredSessionId
            : null;
        paidTasks.push(
          completeCheckoutSession(null, customerEmail || undefined, restoredSid).catch(() => {})
        );
      }

      await Promise.allSettled(paidTasks);

      return NextResponse.json({ ok: true });
    }

    // Non-paid status or fallback logging (do not downgrade already-paid orders)
    const dbOps: PromiseLike<unknown>[] = [
      supabaseAdmin.from("contact_messages").insert([
        {
          name: metaName || "Mollie Webhook",
          email: metaEmail || biz.fromEmail,
          subject: `Mollie Webhook ${rawOrderRef || paymentId}`,
          locale: metaLang,
          message: [
            `[Mollie Webhook ${rawOrderRef || paymentId}]`,
            `Payment ID: ${paymentId}`,
            `Status: ${status}`,
            `Lang: ${metaLang.toUpperCase()}`,
            amountValue ? `Amount: ${amountValue} ${amountCurrency}` : "",
            mollieMethod ? `Method: ${mollieMethod}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]),
    ];

    const isTerminalFailure =
      status === "canceled" || status === "expired" || status === "failed";

    if (existingOrder && idMatches && amountMatches && existingOrder.payment_status !== "paid") {
      const shouldReleaseStock =
        isTerminalFailure &&
        carrierMeta.stock_reserved === true &&
        carrierMeta.stock_released !== true;
      const shouldReleaseCoupon =
        isTerminalFailure &&
        carrierMeta.coupon_claimed === true &&
        carrierMeta.coupon_released !== true &&
        typeof existingOrder.coupon_id === "string";

      dbOps.push(
        supabaseAdmin
          .from("orders")
          .update({
            payment_status: status,
            status: isTerminalFailure ? "cancelled" : "pending",
            carrier_metadata: {
              ...carrierMeta,
              ...(shouldReleaseStock ? { stock_released: true } : {}),
              ...(shouldReleaseCoupon ? { coupon_released: true } : {}),
            },
          })
          .eq("id", existingOrder.id)
      );

      if (shouldReleaseStock && Array.isArray(existingOrder.items)) {
        const releaseItems: StockReservationItem[] = (existingOrder.items as any[])
          .map((it) => ({
            id: String(it?.id || ""),
            name: String(it?.name || ""),
            quantity: Number(it?.quantity || 0),
          }))
          .filter((it) => it.id && it.quantity > 0);
        if (releaseItems.length > 0) {
          dbOps.push(releaseOrderStock(releaseItems));
        }
      }
      if (shouldReleaseCoupon) {
        dbOps.push(releaseCouponUsage(String(existingOrder.coupon_id)));
      }
    } else if (existingOrder && (!idMatches || !amountMatches)) {
      console.warn("Mollie webhook mismatch ignored:", {
        paymentId,
        rawOrderRef,
        idMatches,
        amountMatches,
      });
    }

    await Promise.allSettled(dbOps);

    // Fallback admin notification if paid order was not found in DB
    if (status === "paid" && !existingOrder) {
      const esc = (s: string) =>
        (s || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      try {
        await resend.emails.send({
          from: formatSenderAddress(biz, "Commandes"),
          to: [biz.notificationEmail],
          reply_to: metaEmail || biz.replyToEmail,
          subject: `Paiement confirmé Mollie ${rawOrderRef || paymentId} — ${metaName || metaEmail || "Client"}`,
          html: `
            <div style="font-family:sans-serif;max-width:620px;margin:0 auto;color:#190D10;line-height:1.6;background:#FFFFFF;border:1px solid #E6DDD0;border-radius:16px;padding:24px;">
              <h2 style="color:#176B4A;margin-top:0;">Paiement en ligne confirmé (${esc(rawOrderRef || paymentId)})</h2>
              <p>Commande non retrouvée en base lors du webhook — vérification manuelle recommandée.</p>
              <p><strong>ID Mollie :</strong> ${esc(paymentId)} · <strong>Montant :</strong> ${esc(amountValue)} ${esc(amountCurrency)}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error("WeVino Mollie fallback notification error:", mailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("WeVino Mollie webhook error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
