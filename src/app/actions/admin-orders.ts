"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { createClient } from "@/utils/supabase/server";
import { resolveItemImage } from "@/lib/product-images";

export async function getAdminOrders() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    console.log(`🔍 [ADMIN ORDERS] Fetch attempt by: ${user?.email || 'Unknown User'}`);

    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      console.warn(`⚠️ [ADMIN ORDERS] Unauthorized access attempt by: ${user?.email}`);
      throw new Error(`Unauthorized access for ${user?.email || 'anonymous user'}.`);
    }

  const [{ data, error }, { data: dbProducts }] = await Promise.all([
    supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('products')
      .select('id, slug, name, main_image')
  ]);

  if (error) {
    console.error("❌ [ADMIN ORDERS] Database Fetch Error:", error);
    return [];
  }

  const productMapById: Record<string, string> = {};
  const productMapBySlug: Record<string, string> = {};
  if (dbProducts) {
    (dbProducts as Array<{ id?: string; slug?: string; main_image?: string }>).forEach((p) => {
      if (p.main_image) {
        if (p.id) productMapById[p.id] = p.main_image;
        if (p.slug) productMapBySlug[p.slug] = p.main_image;
      }
    });
  }

  // Map coupon IDs to codes safely
  const isUuid = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
  const rawCouponIds = Array.from(new Set((data || []).map(o => o.coupon_id).filter(Boolean)));
  const uuidCouponIds = rawCouponIds.filter(id => typeof id === 'string' && isUuid(id));
  const couponsMap: Record<string, string> = {};

  if (uuidCouponIds.length > 0) {
    const { data: couponsData, error: couponError } = await supabaseAdmin
      .from('coupons')
      .select('id, code')
      .in('id', uuidCouponIds);
    
    if (!couponError && couponsData) {
      couponsData.forEach(c => {
        couponsMap[c.id] = c.code;
      });
    }
  }

  console.log(`✅ [ADMIN ORDERS] Successfully fetched ${data?.length || 0} orders.`);

  return (data || []).map(order => {
    // Extract human-friendly WEVINO-xxxx-xxxxxx from receipt_url (or payment_intent_id)
    const wevinoId = order.receipt_url?.match(/(?:WEVINO|ORD)-[A-Za-z0-9-]+/)?.[0] || (order.payment_intent_id?.startsWith('WEVINO-') ? order.payment_intent_id : null);
    const displayId = wevinoId || order.payment_intent_id || order.id;

    const cleanPaymentIntentId = order.payment_intent_id?.startsWith('pi_') ? order.payment_intent_id : null;
    const rawCurrency = (order.currency || 'EUR').trim().toUpperCase();
    const formattedTotal = `${Number(order.total_amount || 0).toFixed(2)} ${rawCurrency}`;

    return {
      id: displayId, // Show WEVINO-XXXX, fallback to payment_intent_id or UUID
      supabaseId: order.id, // Keep UUID for DB operations
      customer: `${order.customer_firstname || ''} ${order.customer_lastname || ''}`.trim() || 'Customer',
      customerEmail: order.customer_email || 'N/A',
      customerPhone: order.customer_phone || 'N/A',
      currency: rawCurrency,
      total: formattedTotal,
      totalAmount: Number(order.total_amount || 0),
      status: order.status || 'pending',
      date: new Date(order.created_at).toLocaleString('en-GB', { 
          day: '2-digit', 
          month: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit' 
      }),
      rawDate: order.created_at,
      items: (Array.isArray(order.items) ? (order.items as Array<Record<string, unknown>>) : []).map((item) => {
        const nameObj =
          typeof item.name === 'object' && item.name !== null
            ? (item.name as Record<string, unknown>)
            : null;
        const name = nameObj
          ? String(nameObj['fr'] || nameObj['en'] || nameObj['nl'] || nameObj['de'] || 'Product')
          : String(item.name || 'Product');

        const selectedVariant =
          typeof item.selectedVariant === 'object' && item.selectedVariant !== null
            ? (item.selectedVariant as Record<string, unknown>)
            : null;
        const variantRaw = selectedVariant?.name || item.variant || null;
        const variantObj =
          typeof variantRaw === 'object' && variantRaw !== null
            ? (variantRaw as Record<string, unknown>)
            : null;
        const variantStr = variantObj
          ? String(variantObj['fr'] || variantObj['en'] || Object.values(variantObj)[0] || '')
          : String(variantRaw || '');

        const realId = typeof item._realId === 'string' ? item._realId : typeof item.id === 'string' ? item.id : undefined;

        let image = typeof selectedVariant?.image === 'string' ? selectedVariant.image : null;

        if (!image && realId && productMapById[realId]) {
          image = productMapById[realId];
        }
        if (!image && typeof item.slug === 'string' && productMapBySlug[item.slug]) {
          image = productMapBySlug[item.slug];
        }

        if (!image && item.image) {
          image = typeof item.image === 'string' ? item.image.replace(/^https?:\/\/(www\.)?wevino\.be/, '') : null;
        }

        if (!image) {
          image = resolveItemImage({ ...item, name, variant: variantStr });
        }

        const itemMeta =
          typeof item.metadata === 'object' && item.metadata !== null
            ? (item.metadata as Record<string, unknown>)
            : null;
        const isItemPreorder = Boolean(
          item.is_preorder || 
          itemMeta?.is_preorder || 
          String(item.name || '').toLowerCase().includes('pre-order') ||
          String(item.badge || '').toLowerCase().includes('pre-order')
        );

        return { ...item, name, image, isPreorder: isItemPreorder };
      }), 
      isPreorder: Boolean(
        order.is_preorder || 
        order.metadata?.is_preorder || 
        order.carrier_metadata?.is_preorder || 
        (Array.isArray(order.items) && (order.items as Array<Record<string, unknown>>).some((it) => {
          const itMeta =
            typeof it.metadata === 'object' && it.metadata !== null
              ? (it.metadata as Record<string, unknown>)
              : null;
          return Boolean(
            it.is_preorder || 
            itMeta?.is_preorder || 
            String(it.name || '').toLowerCase().includes('pre-order') ||
            String(it.badge || '').toLowerCase().includes('pre-order')
          );
        }))
      ),
      couponId: (() => {
        if (order.coupon_id && couponsMap[order.coupon_id]) return couponsMap[order.coupon_id];
        if (order.coupon_id && !isUuid(order.coupon_id) && order.coupon_id !== 'none') return order.coupon_id;
        const metaCode =
          order.carrier_metadata?.couponCode ||
          order.carrier_metadata?.coupon_code ||
          order.carrier_metadata?.coupon ||
          order.metadata?.couponCode;
        if (metaCode && metaCode !== 'none') return metaCode;
        return null;
      })(),
      couponCode: (() => {
        if (order.coupon_id && couponsMap[order.coupon_id]) return couponsMap[order.coupon_id];
        if (order.coupon_id && !isUuid(order.coupon_id) && order.coupon_id !== 'none') return order.coupon_id;
        const metaCode =
          order.carrier_metadata?.couponCode ||
          order.carrier_metadata?.coupon_code ||
          order.carrier_metadata?.coupon ||
          order.metadata?.couponCode;
        if (metaCode && metaCode !== 'none') return metaCode;
        return null;
      })(),
      discountTotal: Number(order.discount_total || 0),
      couponDiscount: Number(order.discount_total || 0),
      subtotalAmount: Number(order.subtotal || 0),
      shippingAmount: Number(order.shipping_amount ?? order.carrier_metadata?.shipping_cost ?? 0),
      cardDiscount: Number(order.carrier_metadata?.card_discount || 0),
      trackingNumber: order.tracking_number || null,
      paymentMethod: order.payment_method || 'stripe',
      paymentIntentId: cleanPaymentIntentId,
      phone: order.customer_phone || 'N/A',
      county: order.carrier_metadata?.county || null,
      address: (() => {
        const rawCounty = order.carrier_metadata?.county || null;
        const countyPart = (rawCounty && !String(order.addr_line2 || '').toLowerCase().includes(String(rawCounty).toLowerCase()) && !String(order.addr_city || '').toLowerCase().includes(String(rawCounty).toLowerCase())) ? String(rawCounty) : '';
        return [order.addr_line1, order.addr_line2, countyPart, order.addr_city, order.addr_zip, order.addr_country || 'BE']
          .filter(Boolean)
          .join(', ')
          .replace(/,\s*,/g, ', ')
          .replace(/^,|,$/g, '')
          .trim() || 'N/A';
      })(),
      customerFirstName: order.customer_firstname || '',
      customerLastName: order.customer_lastname || '',
      addrLine1: order.addr_line1 || '',
      addrLine2: order.addr_line2 || '',
      addrCity: order.addr_city || '',
      addrZip: order.addr_zip || '',
      addrCountry: order.addr_country || 'BE',
      shippingType: order.shipping_type || 'hd',
      carrierId: order.carrier_id || null,
      priorityProcessing: order.priority_processing || false,
      giftPackaging: order.gift_packaging || false,
      giftMessage: order.gift_message || null,
      trackingMetadata: (order.tracking_metadata && typeof order.tracking_metadata === 'object' && Object.keys(order.tracking_metadata).length > 0 && (order.tracking_metadata.statusText || order.tracking_metadata.status)) ? order.tracking_metadata : null,
      oblioInvoice: order.tracking_metadata?.oblio_invoice || null
    };
  });
  } catch (err: unknown) {
    console.error('🔥 [ADMIN ORDERS CRASH]', err);
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`CRASH IN SERVER ACTION: ${msg}`);
  }
}
