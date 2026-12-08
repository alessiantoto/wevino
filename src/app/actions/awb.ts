"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { createSamedayAwb, cancelSamedayAwb } from "@/lib/sameday-api";
import { createPacketaParcel, cancelPacketaParcel, fetchPacketCourierNumberWithRetry, resolvePacketaEshop } from "@/lib/packeta-api";
import { resolveRomanianAddress } from "@/lib/romanian-counties";
import { sendAwbTrackingEmail } from "@/lib/resend-service";
import { COUNTRY_SERVICES } from "@/lib/shipping-config";
import { detectPrimaryCourier } from "@/lib/tracking-sync";

export async function generateManualAwbAction(orderIds: string[]) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return { success: false, error: 'Unauthorized' };
    }

    if (!orderIds || orderIds.length === 0) {
      return { success: false, error: 'No orders selected' };
    }

    let successCount = 0;
    let errors: { id: string, message: string }[] = [];

    // Fetch orders data - handle both database UUIDs and customer display IDs (WEVINO-XXXX / payment_intent_id)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const uuids = orderIds.filter(id => uuidRegex.test(id));
    const nonUuids = orderIds.filter(id => !uuidRegex.test(id));

    const ordersMap = new Map<string, any>();

    if (uuids.length > 0) {
      const { data: uuidOrders, error: uuidError } = await supabaseAdmin
        .from('orders')
        .select('*')
        .in('id', uuids);

      if (uuidError) {
        console.error("❌ [AWB ACTION] Error fetching orders by UUID:", uuidError);
      } else if (uuidOrders) {
        uuidOrders.forEach(o => ordersMap.set(o.id, o));
      }
    }

    if (nonUuids.length > 0) {
      for (const rawId of nonUuids) {
        const safeRef = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
        if (!safeRef) continue;
        const { data: matchedOrder, error: matchError } = await supabaseAdmin
          .from('orders')
          .select('*')
          .or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`)
          .maybeSingle();

        if (matchError) {
          console.error(`❌ [AWB ACTION] Error fetching order by displayId ${rawId}:`, matchError);
        } else if (matchedOrder) {
          ordersMap.set(matchedOrder.id, matchedOrder);
        }
      }
    }

    const orders = Array.from(ordersMap.values());

    if (orders.length === 0) {
      return { success: false, error: 'Failed to fetch orders' };
    }

    for (const order of orders) {
      try {
        if (order.tracking_number) {
          errors.push({ id: order.id, message: 'AWB already exists' });
          continue;
        }

        // Extract WEVINO-XXXX ID from receipt_url if available, fallback to payment_intent_id
        const displayId = order.receipt_url?.split('/').slice(-2, -1)[0] || order.payment_intent_id || order.id;

        // Build rawData from individual DB columns (no raw_order_data dependency)
        const rawData = {
          id: displayId,
          locale: order.locale || 'fr',
          paymentMethod: order.payment_method,
          currency: order.currency,
          total: order.total_amount,
          shippingType: order.shipping_type,
          carrierId: String(order.carrier_id || ''),
          branchId: order.branch_id ? String(order.branch_id) : null,
          branchName: order.branch_name,
          customer: {
            firstName: order.customer_firstname,
            lastName: order.customer_lastname,
            email: order.customer_email,
            phone: order.customer_phone,
            addr_line1: order.addr_line1,
            addr_line2: order.addr_line2,
            addr_city: order.addr_city,
            addr_zip: order.addr_zip,
            addr_country: order.addr_country,
          },
          items: order.items || []
        };

        // Direct Sameday is enabled only if credentials exist in env (SAMEDAY_USERNAME/PASSWORD).
        // Otherwise, shipments are routed through PACKETA integration.
        const countryCode = (rawData.customer.addr_country || 'BE').trim().toUpperCase();
        const isDomesticRo = countryCode === 'RO';
        const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);
        const nativeSamedayIds = ['7', 'sameday', 'express'];
        const isSamedayNative = hasNativeSameday && isDomesticRo && nativeSamedayIds.includes(String(rawData.carrierId).toLowerCase());
        let barcode = null;
        let courier: 'sameday' | 'packeta' = isSamedayNative ? 'sameday' : 'packeta';

        // Fetch physical data from products table for accurate weights & dimensions
        const BUNDLE_REGEX = /^(.+)-bundle-(\d+)$/;
        const itemIds = (Array.isArray(rawData.items) ? rawData.items : []).map((i: any) => {
          const match = String(i.id || '').match(BUNDLE_REGEX);
          return match ? match[1] : i.id;
        }).filter(Boolean);

        const productsPhysicalMap = new Map<string, any>();
        if (itemIds.length > 0) {
          const { data: pData } = await supabaseAdmin
            .from('products')
            .select('id, weight, length_mm, width_mm, height_mm')
            .in('id', itemIds);
          if (pData) {
            pData.forEach(p => productsPhysicalMap.set(p.id, p));
          }
        }

        // Calculate accurate weights and dimensions
        let totalWeightKg = 0;
        let maxW = 0, maxH = 0, maxL = 0;
        let sumH = 0;
        if (Array.isArray(rawData.items)) {
          for (const item of rawData.items) {
            const match = String(item.id || '').match(BUNDLE_REGEX);
            const realId = match ? match[1] : item.id;
            const bundleQty = match ? parseInt(match[2], 10) : 1;
            const qty = (Number(item.quantity) || 1) * bundleQty;

            const dbProduct = productsPhysicalMap.get(realId);

            // Weight in DB is stored in kg (e.g. 0.5 kg). If value is > 20, it is in grams.
            let unitWeightKg = 0.5; // fallback 500g
            if (item.weight && Number(item.weight) > 0) {
              const rawW = Number(item.weight);
              unitWeightKg = rawW > 20 ? rawW / 1000 : rawW;
            } else if (dbProduct?.weight && Number(dbProduct.weight) > 0) {
              const rawW = Number(dbProduct.weight);
              unitWeightKg = rawW > 20 ? rawW / 1000 : rawW;
            }

            totalWeightKg += unitWeightKg * qty;

            const w = item.width || dbProduct?.width_mm || 150;
            const h = item.height || dbProduct?.height_mm || 100;
            const l = item.length || dbProduct?.length_mm || 200;

            if (w > maxW) maxW = w;
            if (l > maxL) maxL = l;
            if (h > maxH) maxH = h;
            sumH += (h * qty);
          }
        }

        // Keep 2 decimals and ensure at least 0.1 kg
        totalWeightKg = Math.max(0.1, Number(totalWeightKg.toFixed(2)));
        if (maxW === 0) maxW = 200;
        if (maxL === 0) maxL = 200;
        if (sumH === 0) sumH = 100;

        if (isSamedayNative) {
          let serviceId = rawData.carrierId === 'express' ? 7 : parseInt(rawData.carrierId);

          let parsedItems = rawData.items;
          if (typeof parsedItems === 'string') {
            try { parsedItems = JSON.parse(parsedItems); } catch (e) { }
          }

          const itemsSummary = Array.isArray(parsedItems) && parsedItems.length > 0
            ? parsedItems.map((i: any) => {
              let shortName = typeof i.name === 'object' ? (i.name?.fr || i.name?.en || 'Product') : (i.name || i.title || 'Product');
              let variant = typeof i.selectedVariant?.name === 'object'
                ? (i.selectedVariant.name.fr || i.selectedVariant.name.en || Object.values(i.selectedVariant.name)[0])
                : (i.selectedVariant?.name || i.v || '');

              shortName = shortName.charAt(0).toUpperCase() + shortName.slice(1);

              if (variant && !shortName.includes(`(${variant})`)) {
                shortName = `${shortName} (${variant})`;
              }

              return `${i.quantity || i.q || 1}x ${shortName}`;
            }).join(', ').substring(0, 200)
            : 'No item details';

          const obsString = `${displayId} | ${itemsSummary}`.substring(0, 255);

          const samedayRes = await createSamedayAwb({
            weight: totalWeightKg,
            serviceId: serviceId,
            codAmount: rawData.paymentMethod === 'cod' ? rawData.total : 0,
            recipientName: `${rawData.customer.firstName} ${rawData.customer.lastName}`,
            recipientPhone: rawData.customer.phone,
            county: rawData.customer.addr_city,
            city: rawData.customer.addr_city,
            address: `${rawData.customer.addr_line1} ${rawData.customer.addr_line2 || ''}`.trim(),
            zip: rawData.customer.addr_zip,
            width: maxW > 50 ? Math.round(maxW / 10) : maxW,
            height: sumH > 50 ? Math.round(sumH / 10) : sumH,
            length: maxL > 50 ? Math.round(maxL / 10) : maxL,
            lockerId: rawData.shippingType === 'pudo' ? rawData.branchId : null,
            extra: {
              observation: obsString
            }
          });

          barcode = samedayRes.awbNumber;
        } else {
          // Packeta mapping for European carriers & pickup points
          const countryCode = (rawData.customer.addr_country || 'BE').toUpperCase();

          // Map internal service IDs → real Packeta carrier numeric IDs
          const PACKETA_ID_MAP: Record<string, string> = {
            // Sameday Home Delivery
            'sameday': '7397',
            'sameday_hd': '7397',
            '7': '7397',
            'express': '7397',
            '7397': '7397',

            // FAN Courier Home Delivery
            'fan': '762',
            'fancourier': '762',
            'fan_courier': '762',
            '762': '762',

            // Cargus Home Delivery
            'cargus': '590',
            '590': '590',

            // Sameday Easybox / Box (PUDO)
            '15': '7455',
            'easybox': '7455',
            'sameday_locker': '7455',
            'samedaybox': '7455',
            'sameday_easybox': '7455',
            '7455': '7455',

            // FAN Box (PUDO)
            'fanbox': '32428',
            'fan_box': '32428',
            'fan_locker': '32428',
            '32428': '32428',

            // Posta
            'posta': '39233',
            '39233': '39233',
          };

          const rawCarrierId = String(rawData.carrierId || '').toLowerCase().trim();
          let finalAddressId = PACKETA_ID_MAP[rawCarrierId] || rawData.carrierId;
          let finalPickupPoint: string | undefined = undefined;

          if (rawData.shippingType === 'pudo') {
            if (rawCarrierId === 'sameday' || rawCarrierId === '15' || rawCarrierId === 'easybox' || rawCarrierId === '7455') {
              finalAddressId = '7455';
              finalPickupPoint = rawData.branchId || undefined;
            } else if (rawCarrierId === 'fan' || rawCarrierId === 'fanbox' || rawCarrierId === '32428') {
              finalAddressId = '32428';
              finalPickupPoint = rawData.branchId || undefined;
            } else if (rawData.branchId && /^\d+$/.test(rawData.branchId) && (!rawCarrierId || rawCarrierId === 'packeta' || rawCarrierId === '0')) {
              // Direct Packeta Z-Point / Z-BOX: addressId IS the branchId
              finalAddressId = rawData.branchId;
              finalPickupPoint = undefined;
            } else {
              finalAddressId = PACKETA_ID_MAP[rawCarrierId] || (isDomesticRo ? '7455' : (rawData.branchId || '106'));
              finalPickupPoint = rawData.branchId || undefined;
            }
          } else {
            // Home Delivery: if carrierId is missing or generic, resolve default for that country
            if (!finalAddressId || finalAddressId === 'packeta' || finalAddressId === 'standard' || finalAddressId === '0') {
              finalAddressId = isDomesticRo
                ? '7397'
                : (COUNTRY_SERVICES[countryCode]?.hd?.[0]?.id || COUNTRY_SERVICES['DEFAULT']?.hd?.[0]?.id || '106');
            }
            finalPickupPoint = undefined;
          }

          // Dynamic resolution of Packeta eshop sender
          const finalEshop = resolvePacketaEshop(finalAddressId || rawCarrierId, countryCode);

          // Resolve regional province and postal code if applicable
          const resolvedAddr = isDomesticRo ? resolveRomanianAddress({
            city: rawData.customer.addr_city,
            county: rawData.customer.addr_line2,
            addrLine1: rawData.customer.addr_line1,
            addrLine2: rawData.customer.addr_line2,
            zip: rawData.customer.addr_zip
          }) : null;

          const packet = await createPacketaParcel({
            number: displayId,
            name: rawData.customer.firstName,
            surname: rawData.customer.lastName,
            email: rawData.customer.email,
            phone: rawData.customer.phone,
            addressId: String(finalAddressId || "106"),
            carrierPickupPoint: finalPickupPoint || undefined,
            value: Math.max(1, Number(rawData.total) || 1),
            currency: (rawData.currency || "EUR").toUpperCase(),
            cod: rawData.paymentMethod === 'cod' ? Math.max(0, Number(rawData.total) || 0) : 0,
            country: countryCode,
            street: resolvedAddr?.street || rawData.customer.addr_line1,
            houseNumber: resolvedAddr?.houseNumber || rawData.customer.addr_line2 || "",
            city: rawData.customer.addr_city,
            province: resolvedAddr?.county,
            zip: resolvedAddr?.zip || rawData.customer.addr_zip,
            weight: totalWeightKg,
            length: maxL,
            width: maxW,
            height: sumH,
            eshop: finalEshop
          });

          // Retrieve the genuine courier tracking number (Sameday, FAN Courier, Cargus)
          let courierNumber: string | null = null;
          if (packet.packetId) {
            try {
              courierNumber = await fetchPacketCourierNumberWithRetry(packet.packetId, 3, 500);
            } catch (cnErr) {
              console.warn(`[AWB] Courier number check failed for packet ${packet.packetId}:`, cnErr);
            }
          }

          // Prioritize the real carrier tracking number (e.g. 1COL... for Sameday, 7000... for FAN, COPK... for Cargus)
          barcode = courierNumber || packet.barcode || (packet.packetId ? `Z${packet.packetId}` : packet.packetId);

          // Update DB with tracking number and full courier/packeta metadata
          const effectivePacketId = packet.packetId || (barcode?.startsWith('Z') ? barcode.replace(/^Z/i, '') : null);
          const effectiveCourierNumber = courierNumber || (barcode?.startsWith('Z') ? null : barcode);

          await supabaseAdmin.from('orders').update({
            tracking_number: barcode,
            carrier_metadata: {
              ...(order.carrier_metadata || {}),
              packeta_packet_id: effectivePacketId,
              packeta_barcode: packet.barcode || (effectivePacketId ? `Z${effectivePacketId}` : null),
              courier_tracking_number: effectiveCourierNumber
            }
          }).eq('id', order.id);
        }

        // Send Email (do not block AWB generation on email failure)
        if (rawData.customer.email && barcode) {
          try {
            await sendAwbTrackingEmail(rawData.customer.email, rawData, barcode, courier);
          } catch (emailErr) {
            console.warn(`Could not send tracking email for order ${order.id}:`, emailErr);
            // We DO NOT push to `errors` because the AWB itself was generated successfully!
          }
        }

        successCount++;
      } catch (err: any) {
        console.error(`Error generating AWB for order ${order.id}:`, err);
        errors.push({ id: order.id, message: err instanceof Error ? err.message : 'Unknown error' });
      }
    }

    return {
      success: true,
      generatedCount: successCount,
      errors: errors.length > 0 ? errors : null
    };

  } catch (error: any) {
    console.error("Fatal AWB Generation Error:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteAwbAction(orderId: string) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return { success: false, error: 'Unauthorized' };
    }

    // First fetch the order to get tracking number
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let query = supabaseAdmin.from('orders').select('id, tracking_number, carrier_id, addr_country, carrier_metadata');
    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      const safeRef = String(orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeRef) throw new Error('Invalid order reference.');
      query = query.or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`);
    }
    const { data: order, error: fetchError } = await query.maybeSingle();

    if (fetchError || !order) throw (fetchError || new Error("Order not found"));

    // Call courier API to cancel AWB if it exists
    if (order?.tracking_number) {
      const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);
      const isSamedayNative = hasNativeSameday && detectPrimaryCourier(order.tracking_number, order.addr_country, order.carrier_id) === 'sameday';
      if (isSamedayNative) {
        await cancelSamedayAwb(order.tracking_number);
      } else {
        const packetIdToCancel = order.carrier_metadata?.packeta_packet_id || (order.tracking_number?.startsWith('Z') ? order.tracking_number.replace(/^Z/i, '') : null);
        if (packetIdToCancel) {
          await cancelPacketaParcel(packetIdToCancel);
        }
      }
    }

    const { error } = await supabaseAdmin
      .from('orders')
      .update({
        tracking_number: null,
        tracking_metadata: null,
        carrier_metadata: {
          ...(order.carrier_metadata || {}),
          packeta_packet_id: null,
          packeta_barcode: null,
          courier_tracking_number: null
        }
      })
      .eq('id', order.id);

    if (error) {
      throw error;
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting AWB:", error);
    return { success: false, error: error.message };
  }
}

export async function syncAllTrackingAction() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    const { syncUndeliveredOrdersTracking } = await import('@/lib/tracking-sync');
    const result = await syncUndeliveredOrdersTracking(100);
    return { success: true, result };
  } catch (error: any) {
    console.error("syncAllTrackingAction failed:", error);
    return { success: false, error: error.message };
  }
}

