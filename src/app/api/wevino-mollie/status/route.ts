import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyScopedToken } from "@/lib/security";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const { allowed } = await checkRateLimit(rateLimiters.checkoutUpdate, ip, "checkoutUpdate");
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const url = new URL(req.url);
  const orderRef = (url.searchParams.get("order") || "").trim();
  const token = (url.searchParams.get("st") || "").trim();

  if (!orderRef || !token || !verifyScopedToken("order-status", orderRef, token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("payment_status, status, payment_method, carrier_metadata, metadata")
    .eq("payment_intent_id", orderRef)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ ok: true, status: "unknown" });
  }

  let payStatus = String(order.payment_status || "pending").toLowerCase();

  // If webhook hasn't arrived yet after return from Mollie, query live status directly
  const carrierMeta = (order.carrier_metadata || {}) as Record<string, unknown>;
  const orderMeta = (order.metadata || {}) as Record<string, unknown>;
  const mollieId =
    typeof carrierMeta.mollie_id === "string"
      ? carrierMeta.mollie_id
      : typeof orderMeta.mollie_id === "string"
      ? orderMeta.mollie_id
      : null;

  const apiKey = process.env.MOLLIE_API_KEY?.trim();
  if (payStatus === "pending" && order.payment_method === "mollie" && mollieId && apiKey) {
    try {
      const mRes = await fetch(
        `https://api.mollie.com/v2/payments/${encodeURIComponent(mollieId)}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${apiKey}` },
          cache: "no-store",
        }
      );
      if (mRes.ok) {
        const mJson = await mRes.json();
        const liveStatus = String(mJson?.status || "").toLowerCase();
        if (liveStatus) {
          payStatus = liveStatus;
        }
      }
    } catch {
      // Fall back to DB status cleanly
    }
  }

  return NextResponse.json({
    ok: true,
    status: payStatus,
    orderStatus: String(order.status || "pending").toLowerCase(),
  });
}
