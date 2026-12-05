import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getNetopiaOperationStatus } from "@/lib/netopia";
import { processOrder } from "@/lib/orders";
import type { OrderData } from "@/lib/orders";

async function verifyAndReconcileOrder(orderId: string) {
  const cleanId = String(orderId).trim();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);

  let query = supabaseAdmin.from("orders").select("*");
  if (isUuid) {
    query = query.eq("id", cleanId);
  } else {
    query = query.eq("payment_intent_id", cleanId);
  }

  const { data: order, error } = await query.maybeSingle();

  if (error || !order) {
    return { found: false, error: "Order not found" };
  }

  let currentStatus = order.status;

  // If order is still 'pending', check real-time status at Netopia using the recorded ntpID
  if (currentStatus === "pending") {
    const ntpId = order.carrier_metadata?.ntp_id;
    if (ntpId) {
      try {
        const liveResult = await getNetopiaOperationStatus(ntpId, order.currency || "RON");
        if (liveResult.success && liveResult.isPaid) {
          console.log(`🎉 [NETOPIA VERIFY] Live check CONFIRMED payment for order #${order.payment_intent_id}!`);

          const updatedMetadata = {
            ...(typeof order.carrier_metadata === "object" ? order.carrier_metadata : {}),
            paid_at: new Date().toISOString(),
            payment_provider: "netopia"
          };

          await supabaseAdmin
            .from("orders")
            .update({
              status: "processing",
              carrier_metadata: updatedMetadata,
              updated_at: new Date().toISOString()
            })
            .eq("id", order.id);

          currentStatus = "processing";

          // Trigger fulfillment in background (Invoice, SPV, Email)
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

            console.log(`🚀 [NETOPIA VERIFY] Triggering processOrder for order #${order.payment_intent_id}...`);
            await processOrder(orderDataForProcessing);
          } catch (procErr) {
            console.error("⚠️ [NETOPIA VERIFY] Error in processOrder background tasks:", procErr);
          }
        } else if (liveResult.success && liveResult.isFailed) {
          console.warn(`⚠️ [NETOPIA VERIFY] Live check detected failed payment for order #${order.payment_intent_id}`);
          await supabaseAdmin
            .from("orders")
            .update({
              status: "failed",
              updated_at: new Date().toISOString()
            })
            .eq("id", order.id);

          currentStatus = "failed";
        }
      } catch (checkErr) {
        console.warn("⚠️ [NETOPIA VERIFY] Live status check skipped due to error:", checkErr);
      }
    }
  }

  return {
    found: true,
    orderId: order.payment_intent_id,
    status: currentStatus,
    amount: order.total_amount,
    currency: order.currency
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId") || searchParams.get("order_id") || searchParams.get("id");

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId parameter" }, { status: 400 });
  }

  try {
    const res = await verifyAndReconcileOrder(orderId);
    if (!res.found) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      orderId: res.orderId,
      status: res.status,
      amount: res.amount,
      currency: res.currency
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const orderId = body.orderId || body.order_id || body.id;

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const res = await verifyAndReconcileOrder(orderId);
    if (!res.found) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      orderId: res.orderId,
      status: res.status,
      amount: res.amount,
      currency: res.currency
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
