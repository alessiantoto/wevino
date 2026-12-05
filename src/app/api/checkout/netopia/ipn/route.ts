import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { processOrder } from "@/lib/orders";
import type { OrderData } from "@/lib/orders";

/**
 * Helper to build the mandatory XML acknowledgment required by Netopia Payments.
 * Netopia's callback engine parses the response as XML looking for the <crc> node;
 * returning JSON causes Netopia to flag a callback error and show "Eroare generală" to the user.
 *
 * SUCCESS: error_type="0" error_code="0" — IPN was processed OK, no retry needed.
 * TEMP ERROR: error_type="1" error_code=N — Netopia will retry the IPN later.
 * PERM ERROR: error_type="2" error_code=N — Netopia will NOT retry.
 */
function makeNetopiaXmlResponse(errorType = 0, errorCode = 0, message = "OK") {
  // On success we omit error_type (or use 0) per official Netopia docs:
  // <crc error_code="0">OK</crc>
  const attrs = errorType === 0
    ? `error_code="${errorCode}"`
    : `error_type="${errorType}" error_code="${errorCode}"`;
  const xml = `<?xml version="1.0" encoding="utf-8"?>\n<crc ${attrs}>${message}</crc>`;
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}

export async function POST(req: Request) {
  console.log("🔔 [NETOPIA IPN] Received notification from Netopia Payments");

  let payload: any = {};
  const contentType = req.headers.get("content-type") || "";

  try {
    if (contentType.includes("application/json")) {
      payload = await req.json();
    } else if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const entries: Record<string, any> = {};
      formData.forEach((val, key) => {
        entries[key] = val;
      });
      payload = entries;
      // If Netopia wrapped JSON in a form field like 'data' or 'json'
      if (entries.data && typeof entries.data === "string") {
        try {
          payload = JSON.parse(entries.data);
        } catch {}
      }
    } else {
      const text = await req.text();
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { raw: text };
      }
    }
  } catch (parseErr) {
    console.error("❌ [NETOPIA IPN] Error reading IPN body:", parseErr);
  }

  console.log("📦 [NETOPIA IPN Payload]:", JSON.stringify(payload, null, 2));

  // Extract order identifier across all possible Netopia v2 variations
  const orderId = (
    payload?.order?.orderID ||
    payload?.order?.orderId ||
    payload?.orderID ||
    payload?.orderId ||
    payload?.order_id ||
    payload?.payment?.orderID ||
    payload?.payment?.orderId ||
    payload?.payment?.order_id ||
    payload?.data?.order?.orderID ||
    payload?.data?.order?.orderId ||
    payload?.data?.orderID ||
    payload?.data?.orderId ||
    payload?.data?.payment?.orderID ||
    payload?.data?.payment?.orderId ||
    payload?.id
  );

  const ntpId = (
    payload?.payment?.ntpID ||
    payload?.payment?.ntpId ||
    payload?.ntpID ||
    payload?.ntpId ||
    payload?.ntp_id ||
    payload?.data?.payment?.ntpID ||
    payload?.data?.payment?.ntpId ||
    payload?.data?.ntpID ||
    payload?.data?.ntp_id ||
    payload?.order?.ntpID
  );

  const statusVal = (
    payload?.payment?.status ??
    payload?.data?.payment?.status ??
    payload?.status ??
    payload?.data?.status ??
    payload?.action ??
    payload?.data?.action
  );

  const errorCode = (
    payload?.data?.error?.code ??
    payload?.error?.code ??
    payload?.data?.error?.status ??
    payload?.error?.status
  );

  if (!orderId) {
    console.warn("⚠️ [NETOPIA IPN] Missing orderId in notification:", payload);
    return makeNetopiaXmlResponse(1, 0, "Order ID missing but acknowledged");
  }

  try {
    const cleanId = String(orderId).trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);

    // 1. Find the order in database (support both display ID and UUID without Postgres UUID casting errors)
    let orderQuery = supabaseAdmin.from("orders").select("*");
    if (isUuid) {
      orderQuery = orderQuery.eq("id", cleanId);
    } else {
      orderQuery = orderQuery.eq("payment_intent_id", cleanId);
    }

    const { data: order, error: findError } = await orderQuery.maybeSingle();

    if (findError || !order) {
      console.error(`❌ [NETOPIA IPN] Order not found for orderId ${cleanId}:`, findError);
      return makeNetopiaXmlResponse(2, 404, "Order not found in store");
    }

    console.log(`🔍 [NETOPIA IPN] Found order #${order.payment_intent_id} (Current status: ${order.status})`);

    // 2. Determine if payment is confirmed
    // Netopia REST v2 status: 3 = Paid, 5 = Confirmed, errorCode: "00" = Approved
    const isPaid = (
      statusVal === 3 ||
      statusVal === 5 ||
      statusVal === "3" ||
      statusVal === "5" ||
      errorCode === "00" ||
      errorCode === "0" ||
      String(statusVal).toLowerCase() === "confirmed" ||
      String(statusVal).toLowerCase() === "paid" ||
      String(statusVal).toLowerCase() === "approved" ||
      String(statusVal).toLowerCase() === "success"
    );

    const isFailed = (
      statusVal === 4 ||
      statusVal === "4" ||
      statusVal === 11 ||
      statusVal === 12 ||
      statusVal === "11" ||
      statusVal === "12" ||
      errorCode === "16" ||
      errorCode === "19" ||
      errorCode === "20" ||
      errorCode === "21" ||
      String(statusVal).toLowerCase() === "cancelled" ||
      String(statusVal).toLowerCase() === "canceled" ||
      String(statusVal).toLowerCase() === "rejected" ||
      String(statusVal).toLowerCase() === "failed"
    );

    if (isPaid) {
      console.log(`🎉 [NETOPIA IPN] Payment CONFIRMED for order #${order.payment_intent_id}!`);

      if (order.status !== "processing" && order.status !== "paid" && order.status !== "shipped" && order.status !== "completed") {
        // Update order status
        const updatedMetadata = {
          ...(typeof order.carrier_metadata === "object" ? order.carrier_metadata : {}),
          ntp_id: ntpId || order.carrier_metadata?.ntp_id || null,
          paid_at: new Date().toISOString(),
          payment_provider: "netopia"
        };

        const { error: updateError } = await supabaseAdmin
          .from("orders")
          .update({
            status: "processing",
            carrier_metadata: updatedMetadata,
            updated_at: new Date().toISOString()
          })
          .eq("id", order.id);

        if (updateError) {
          console.error("❌ [NETOPIA IPN] Failed to update order status:", updateError);
        } else {
          console.log(`✅ [NETOPIA IPN] Order #${order.payment_intent_id} marked as 'processing' (paid).`);
        }

        // Trigger order fulfillment (Invoice, SPV, Email)
        try {
          const orderDataForProcessing: OrderData = {
            id: order.payment_intent_id,
            paymentIntentId: order.payment_intent_id,
            date: new Date(order.created_at || Date.now()).toLocaleDateString("ro-RO"),
            currency: order.currency || "RON",
            locale: "ro",
            total: Number(order.total_amount),
            subtotal: Number(order.subtotal),
            discount: Number(order.discount_total || 0),
            cardDiscount: Number(order.carrier_metadata?.card_discount ?? 5),
            coupon_id: order.coupon_id,
            paymentMethod: "online",
            shippingType: (order.shipping_type as "hd" | "pudo") || "hd",
            carrierId: String(order.carrier_id || "packeta"),
            shipping: Number(order.shipping_amount || 0),
            branchId: order.branch_id || undefined,
            branchName: order.branch_name || undefined,
            customer: {
              firstName: order.customer_firstname || "",
              lastName: order.customer_lastname || "",
              email: order.customer_email || "",
              phone: order.customer_phone || "",
              addr_line1: order.addr_line1 || "",
              addr_line2: order.addr_line2 || undefined,
              addr_city: order.addr_city || "",
              addr_zip: order.addr_zip || "",
              addr_country: order.addr_country || "RO",
            },
            items: Array.isArray(order.items) ? order.items : [],
            priorityProcessing: order.priority_processing || false,
            giftPackaging: order.gift_packaging || false,
            giftMessage: order.gift_message || null,
            status: "processing"
          };

          console.log(`🚀 [NETOPIA IPN] Triggering processOrder for order #${order.payment_intent_id}...`);
          await processOrder(orderDataForProcessing);
          console.log(`✅ [NETOPIA IPN] processOrder complete for order #${order.payment_intent_id}.`);
        } catch (procErr) {
          console.error("⚠️ [NETOPIA IPN] Error in processOrder background tasks:", procErr);
        }
      } else {
        console.log(`ℹ️ [NETOPIA IPN] Order #${order.payment_intent_id} was already processed (status: ${order.status}).`);
      }
    } else if (isFailed) {
      console.warn(`⚠️ [NETOPIA IPN] Payment failed or cancelled for order #${order.payment_intent_id} (Status: ${statusVal})`);
      if (order.status === "pending") {
        await supabaseAdmin
          .from("orders")
          .update({
            status: "cancelled",
            updated_at: new Date().toISOString()
          })
          .eq("id", order.id);
      }
    } else {
      console.log(`ℹ️ [NETOPIA IPN] Payment status '${statusVal}' for order #${order.payment_intent_id} (no state transition required).`);
    }

    // Standard Netopia IPN acknowledgment format (XML required by Netopia callback runner)
    // error_type="0" error_code="0" = SUCCESS, no retry needed
    return makeNetopiaXmlResponse(0, 0, "OK");
  } catch (err: any) {
    console.error("❌ [NETOPIA IPN Server Exception]:", err);
    // error_type="1" = temporary error, Netopia will retry
    return makeNetopiaXmlResponse(1, 0, "Internal server error");
  }
}

// Netopia ping verification
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "Netopia Payments IPN Webhook Receiver",
    timestamp: new Date().toISOString()
  });
}
