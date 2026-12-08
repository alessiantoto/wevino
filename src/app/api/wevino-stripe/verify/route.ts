import { NextResponse } from "next/server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  ensureWeVinoStripeOrderInDb,
  getExpandedPaymentIntent,
  isStripeConfigured,
} from "@/lib/wevino-stripe";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const { allowed } = await checkRateLimit(rateLimiters.checkoutUpdate, ip, "checkoutUpdate");
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json({ error: "Stripe is not configured" }, { status: 501 });
    }

    const body = await req.json().catch(() => ({}));
    const rawClientSecret =
      typeof body?.clientSecret === "string" ? body.clientSecret.trim() : "";
    const rawPiId =
      typeof body?.paymentIntentId === "string" ? body.paymentIntentId.trim() : "";

    const paymentIntentId =
      rawPiId || (rawClientSecret ? rawClientSecret.split("_secret_")[0] : "");

    if (!paymentIntentId || !paymentIntentId.startsWith("pi_")) {
      return NextResponse.json({ error: "Invalid payment intent identifier" }, { status: 400 });
    }

    const pi = await getExpandedPaymentIntent(paymentIntentId);

    // Require matching Stripe client_secret so no third party can query another buyer's PI
    if (!rawClientSecret || !pi.client_secret || rawClientSecret !== pi.client_secret) {
      return NextResponse.json({ error: "Unauthorized payment session" }, { status: 403 });
    }

    let orderRef: string | undefined;

    if (pi.status === "succeeded") {
      // Give webhook a brief moment, then execute idempotent sync fallback if needed
      const { data: existing } = await supabaseAdmin
        .from("orders")
        .select("payment_intent_id, payment_status")
        .or(`payment_intent_id.eq.${pi.id},carrier_metadata->>stripe_pi_id.eq.${pi.id}`)
        .limit(1)
        .maybeSingle();

      if (existing && existing.payment_status === "paid") {
        orderRef = String(existing.payment_intent_id);
      } else {
        await new Promise((r) => setTimeout(r, 1200));
        const res = await ensureWeVinoStripeOrderInDb(pi);
        orderRef = res.orderRef;
      }
    }

    return NextResponse.json({
      status: pi.status,
      orderRef,
      amountEur: Number(((pi.amount_received || pi.amount || 0) / 100).toFixed(2)),
    });
  } catch (err) {
    console.error("[WEVINO STRIPE VERIFY] Error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
