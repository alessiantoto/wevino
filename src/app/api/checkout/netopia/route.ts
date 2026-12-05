import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { validateCoupon } from "@/app/actions/coupons";
import { calculateOrderTotal, CartItem } from "@/lib/cart-calculations";
import { verifyCsrfToken } from "@/lib/csrf";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { getNextOrderNumber } from "@/lib/sequences";
import { startNetopiaCardPayment } from "@/lib/netopia";
import { completeCheckoutSession } from "@/app/actions/checkout-tracking";
import { resolveRomanianAddress } from "@/lib/romanian-counties";

export async function POST(req: Request) {
  try {
    // 1. Rate limiting check (max 5 checkout attempts per min per IP)
    const ip = getClientIp(req);
    const { allowed, retryAfter, headers: rlHeaders } = await checkRateLimit(
      rateLimiters.checkout,
      ip,
      "checkout"
    );

    if (!allowed) {
      console.warn(`⚠️ [NETOPIA CHECKOUT] Rate limit exceeded for IP: ${ip}`);
      return NextResponse.json(
        { error: "Prea multe comenzi încercate. Vă rugăm să încercați mai târziu.", retryAfter },
        { status: 429, headers: rlHeaders }
      );
    }

    // 2. CSRF validation
    const csrfToken = req.headers.get("x-csrf-token");
    const isCsrfValid = await verifyCsrfToken(csrfToken || "");
    if (!isCsrfValid) {
      console.warn(`⚠️ [NETOPIA CHECKOUT] CSRF validation failed for IP: ${ip}`);
      return NextResponse.json({ error: "CSRF token validation failed" }, { status: 403 });
    }

    // 3. Parse request payload
    const body = await req.json();
    const {
      email, firstName, lastName, phone,
      line1, line2, city, state, postal_code, country,
      shipping_type, carrier_id, branch_id, branch_name,
      items, couponCode, locale = "ro",
      priority_processing, gift_packaging, gift_message
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Coșul este gol." }, { status: 400 });
    }

    if (!email || !firstName || !lastName || !phone || !line1 || !city) {
      return NextResponse.json({ error: "Datele de contact și livrare sunt incomplete." }, { status: 400 });
    }

    // 4. Secure extraction of real DB prices
    const BUNDLE_REGEX = /^(.+)-bundle-(\d+)$/;
    const processedItems = items.map((item: any) => {
      const match = item.id?.match(BUNDLE_REGEX);
      if (match) {
        return { ...item, _realId: match[1], _bundleQty: parseInt(match[2]), _isBundle: true };
      }
      return { ...item, _realId: item.id, _isBundle: false };
    });

    const itemIds = processedItems.map((i: any) => i._realId);
    const { data: dbProducts, error: dbError } = await supabaseAdmin
      .from("products")
      .select("id, price_numeric, weight")
      .in("id", itemIds);

    if (dbError || !dbProducts || dbProducts.length === 0) {
      throw new Error("Eroare la validarea produselor din baza de date.");
    }

    // 5. Build calculation items
    const calculationItems: CartItem[] = processedItems.map((clientItem: any) => {
      const dbProduct = dbProducts.find((p) => p.id === clientItem._realId);
      if (!dbProduct) throw new Error(`Produs invalid: ${clientItem._realId}`);

      let price = dbProduct.price_numeric;
      if (clientItem._isBundle && clientItem.price) {
        const clientPrice = Number(clientItem.price);
        const maxAllowed = dbProduct.price_numeric * clientItem._bundleQty;
        if (clientPrice > 0 && clientPrice <= maxAllowed) {
          price = clientPrice;
        }
      }

      return {
        id: clientItem.id,
        quantity: Math.max(1, Number(clientItem.quantity) || 1),
        weight: dbProduct.weight || 0.2,
        price
      };
    });

    // 6. Validate coupon if provided
    let couponData = null;
    if (couponCode) {
      const preResult = calculateOrderTotal(calculationItems, "RON");
      try {
        const couponResult = await validateCoupon(couponCode, preResult.subtotal / 100);
        if (couponResult?.isValid && couponResult?.coupon) {
          couponData = couponResult.coupon;
        }
      } catch (e) {
        console.warn("Avertisment validare cupon Netopia:", e);
      }
    }

    // 7. Final total calculation (products + shipping - discounts)
    const options = { priority_processing, gift_packaging, payment_method: "online" };
    const result = calculateOrderTotal(calculationItems, "RON", country, shipping_type, couponData, carrier_id, options);

    // 8. Generate sequential Unique Order ID (e.g. PRIMERA-0018)
    const uniqueOrderId = await getNextOrderNumber();

    // 9. Save initial order in Supabase with status 'pending'
    const isRo = String(country || 'RO').toUpperCase() === 'RO';
    const resolvedAddr = isRo ? resolveRomanianAddress({
      city,
      county: state,
      addrLine1: line1,
      addrLine2: line2,
      zip: postal_code
    }) : null;
    const definitiveCounty = state || resolvedAddr?.county || null;
    const effectiveZip = postal_code || resolvedAddr?.zip || "";
    const effectiveLine2 = String([state ? `Jud. ${state}` : (definitiveCounty ? `Jud. ${definitiveCounty}` : null), line2].filter(Boolean).join(", ") || "").substring(0, 500);

    const orderPayload = {
      payment_intent_id: uniqueOrderId,
      status: "pending",
      payment_method: "netopia",
      subtotal: result.subtotal / 100,
      discount_total: (result.bundleDiscount + result.couponDiscount) / 100,
      total_amount: result.total / 100,
      shipping_amount: result.shippingCost / 100,
      carrier_metadata: {
        card_discount: result.cardDiscount / 100,
        county: definitiveCounty,
        judet: definitiveCounty,
        shipping_cost: result.shippingCost / 100
      },
      coupon_id: couponData?.id || null,
      currency: "RON",
      customer_email: email,
      customer_firstname: firstName,
      customer_lastname: lastName,
      customer_phone: phone,
      addr_line1: String(line1 || "").substring(0, 500),
      addr_line2: effectiveLine2 || null,
      addr_city: String(city || "").substring(0, 500),
      addr_zip: String(effectiveZip || "").substring(0, 100),
      addr_country: String(country || "").substring(0, 100),
      shipping_type,
      carrier_id,
      branch_id,
      branch_name,
      items: processedItems.map((clientItem: any) => {
        const secureCalcItem = calculationItems.find(c => c.id === clientItem.id);
        const variantName = typeof clientItem.selectedVariant?.name === "object"
          ? clientItem.selectedVariant.name.ro || Object.values(clientItem.selectedVariant.name)[0]
          : clientItem.selectedVariant?.name;
        const isBundle = String(clientItem.id).includes("-bundle-") || (clientItem.name && String(clientItem.name).toLowerCase().includes("pachet"));
        const effectiveImage = isBundle 
          ? "https://media.primeratop.ro/products/main/coperta_gourmet.png" 
          : (clientItem.selectedVariant?.image || clientItem.image || "");
        return {
          ...clientItem,
          id: clientItem._realId,
          price: secureCalcItem ? secureCalcItem.price : clientItem.price,
          variant: variantName || null,
          selectedVariant: clientItem.selectedVariant || (variantName ? { name: variantName } : null),
          image: effectiveImage,
        };
      }),
      priority_processing: priority_processing || false,
      gift_packaging: gift_packaging || false,
      gift_message: gift_message ? String(gift_message).substring(0, 1000) : null,
      created_at: new Date().toISOString()
    };

    const { error: insertError } = await supabaseAdmin.from("orders").insert(orderPayload);
    if (insertError) {
      console.error("❌ [NETOPIA CHECKOUT] Failed to persist pending order:", insertError);
      throw new Error(`Salvarea comenzii în baza de date a eșuat: ${insertError.message}`);
    }

    // Mark checkout session as completed
    try {
      await completeCheckoutSession(null, email);
    } catch (trackErr) {
      console.warn("⚠️ [GDPR Abandoned Cart] Failed to mark Netopia session completed:", trackErr);
    }

    // 10. Call Netopia REST API to initiate card payment and get paymentURL
    // IMPORTANT: baseUrl must always be the canonical production URL so Netopia can reach
    // the IPN webhook. Using the request 'origin' could be a Vercel preview URL or localhost
    // that Netopia's server cannot reach, causing all IPN callbacks to fail.
    const canonicalBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://primeratop.ro";
    const netopiaRes = await startNetopiaCardPayment({
      orderId: uniqueOrderId,
      amount: result.total / 100,
      currency: "RON",
      description: `Comanda #${uniqueOrderId} Primera Top`,
      customer: {
        email,
        phone,
        firstName,
        lastName,
        city,
        state,
        address: line1,
        country
      },
      locale,
      baseUrl: canonicalBaseUrl
    });

    if (!netopiaRes.success || !netopiaRes.paymentUrl) {
      console.error("❌ [NETOPIA CHECKOUT] Netopia payment start failed:", netopiaRes.error);
      
      // Update order status to failed
      await supabaseAdmin
        .from("orders")
        .update({ status: "failed", carrier_metadata: { error: netopiaRes.error } })
        .eq("payment_intent_id", uniqueOrderId);

      return NextResponse.json(
        { error: netopiaRes.error || "Inițializarea plății Netopia a eșuat." },
        { status: 400 }
      );
    }

    // Update order with paymentURL and ntpId (merge to preserve card_discount)
    await supabaseAdmin
      .from("orders")
      .update({
        carrier_metadata: {
          ...orderPayload.carrier_metadata,
          ntp_id: netopiaRes.ntpId || null,
          payment_url: netopiaRes.paymentUrl
        }
      })
      .eq("payment_intent_id", uniqueOrderId);

    console.log(`🚀 [NETOPIA CHECKOUT] Order #${uniqueOrderId} created. Redirecting to: ${netopiaRes.paymentUrl}`);

    return NextResponse.json({
      success: true,
      paymentUrl: netopiaRes.paymentUrl,
      orderId: uniqueOrderId
    });
  } catch (error: any) {
    console.error("❌ [NETOPIA CHECKOUT ERROR]:", error);
    return NextResponse.json(
      { error: error.message || "Eroare la inițializarea plății online cu cardul." },
      { status: 500 }
    );
  }
}
