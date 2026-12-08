import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { generateEpcSepaQrBuffer, verifySepaQrToken } from "@/lib/epc-qr";
import { getWeVinoFullConfig } from "@/lib/wevino-settings";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Serves a verifiable, read-only EPC069-12 SEPA QR PNG image for order emails.
 * Amounts and beneficiary IBAN are loaded server-side from Supabase + business settings.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderRef = (searchParams.get("ref") || "").trim();
  const token = (searchParams.get("t") || "").trim();

  if (!orderRef || !verifySepaQrToken(orderRef, token)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const [{ data: order, error }, biz] = await Promise.all([
    supabaseAdmin
      .from("orders")
      .select("total_amount, payment_method, carrier_metadata")
      .eq("payment_intent_id", orderRef)
      .maybeSingle(),
    getWeVinoFullConfig(),
  ]);

  if (error || !order || order.payment_method !== "sepa") {
    return new NextResponse("Not Found", { status: 404 });
  }

  const cm =
    order.carrier_metadata && typeof order.carrier_metadata === "object"
      ? (order.carrier_metadata as Record<string, unknown>)
      : {};
  const authTotals =
    cm.authTotals && typeof cm.authTotals === "object"
      ? (cm.authTotals as Record<string, unknown>)
      : {};
  const amountEur = Number(authTotals.totalInclEur ?? order.total_amount);

  if (!Number.isFinite(amountEur) || amountEur <= 0 || !biz.sepaIban || !biz.sepaBeneficiary) {
    return new NextResponse("Unavailable", { status: 404 });
  }

  const pngBuffer = await generateEpcSepaQrBuffer({
    iban: biz.sepaIban,
    bic: biz.sepaBic,
    beneficiary: biz.sepaBeneficiary,
    amountEur,
    reference: orderRef,
    remittanceText: `${biz.brandName} ${orderRef}`,
  });

  if (!pngBuffer) {
    return new NextResponse("Unavailable", { status: 404 });
  }

  return new NextResponse(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
