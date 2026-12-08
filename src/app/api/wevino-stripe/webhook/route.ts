import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { ensureWeVinoStripeOrderInDb, getStripeClient } from "@/lib/wevino-stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const stripe = getStripeClient();
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  let event: Stripe.Event;

  try {
    if (!signature || !webhookSecret) {
      console.error("[WEVINO STRIPE WEBHOOK] Missing signature or STRIPE_WEBHOOK_SECRET.");
      return NextResponse.json(
        { error: "Webhook signature or secret missing" },
        { status: 400 }
      );
    }

    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "invalid signature";
    console.error(`[WEVINO STRIPE WEBHOOK] Verification failed: ${msg}`);
    return NextResponse.json({ error: "Webhook Signature Error" }, { status: 400 });
  }

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object as Stripe.PaymentIntent;
    try {
      const res = await ensureWeVinoStripeOrderInDb(pi);
      return NextResponse.json({
        received: true,
        outcome: res.outcome,
        orderRef: res.orderRef,
      });
    } catch (syncError) {
      // Return HTTP 500 so Stripe retries automatically for up to ~48h
      console.error("[WEVINO STRIPE WEBHOOK] Persistence failed — triggering retry:", syncError);
      return NextResponse.json(
        { error: "Order persistence failed — retry required" },
        { status: 500 }
      );
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const failedPi = event.data.object as Stripe.PaymentIntent;
    const reason = failedPi.last_payment_error?.message || "Payment attempt failed";
    console.warn(`[WEVINO STRIPE WEBHOOK] Failed PI ${failedPi.id}: ${reason}`);
    await supabaseAdmin
      .from("contact_messages")
      .insert([
        {
          name: String(failedPi.metadata?.fullName || "Stripe Client"),
          email: String(failedPi.receipt_email || failedPi.metadata?.email || "noreply@wevino.be"),
          subject: `Stripe Payment Failed (${failedPi.id})`,
          locale: String(failedPi.metadata?.locale || "fr"),
          message: `[Stripe Payment Failed]\nPI: ${failedPi.id}\nReason: ${reason}`,
        },
      ])
      .then(() => {});
    return NextResponse.json({ received: true, handled: "payment_failed" });
  }

  return NextResponse.json({ received: true, ignored: event.type });
}
