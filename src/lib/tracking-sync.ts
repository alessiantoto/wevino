import { supabaseAdmin } from './supabase-admin';
import { getPacketStatus } from './packeta-api';
import { getSamedayAwbStatus } from './sameday-api';

export interface SyncTrackingResult {
  totalChecked: number;
  updatedCount: number;
  deliveredCount: number;
  returnedCount: number;
  inTransitCount: number;
  skippedCount: number;
  errors: Array<{ id: string; awb: string; error: string }>;
}

/**
 * Detecție inteligentă Sameday vs Packeta:
 * 1. Geografică: Sameday e doar pentru comenzi în România (RO), iar Packeta este pentru comenzi în afara României.
 * 2. Format cod AWB:
 *    - Codurile care încep cu 1ONB, 2ONB, conțin ONB sau sunt alfanumerice fără Z sunt trimise prioritar către Sameday API.
 *    - Codurile pur numerice de 10 cifre (sau 7-12 cifre) sau cu prefix Z sunt trimise prioritar către Packeta API.
 */
export function detectPrimaryCourier(
  trackingNumber: string,
  country?: string | null,
  carrierId?: string | null
): 'sameday' | 'packeta' {
  const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);
  if (!hasNativeSameday) {
    return 'packeta';
  }

  const cleanAwb = (trackingNumber || '').trim();
  const upperAwb = cleanAwb.toUpperCase();
  const cleanCountry = (country || '').trim().toUpperCase();
  const isRomania = cleanCountry === 'RO' || cleanCountry === 'ROMANIA' || cleanCountry === 'ROMÂNIA';
  const hasCountry = Boolean(cleanCountry);

  // 1. Verificare prefixe / formate specifice cod AWB
  const startsWithONB = upperAwb.startsWith('1ONB') || upperAwb.startsWith('2ONB') || upperAwb.includes('ONB');
  const startsWithZ = upperAwb.startsWith('Z');
  const isPureNumeric10Digits = /^\d{7,12}$/.test(cleanAwb); // Codurile Packeta sunt pur numerice (uzual 10 cifre)
  const isAlphanumericWithoutZ = /^[A-Z0-9]+$/i.test(cleanAwb) && !startsWithZ && !isPureNumeric10Digits && isNaN(Number(cleanAwb));

  // Prioritate 1: Pattern-uri specifice clare de AWB
  if (startsWithONB) {
    return 'sameday';
  }

  if (startsWithZ || isPureNumeric10Digits) {
    return 'packeta';
  }

  if (isAlphanumericWithoutZ) {
    return 'sameday';
  }

  // Prioritate 2: Regula de țară (Sameday doar RO, Packeta afară)
  if (hasCountry) {
    if (isRomania) {
      return 'sameday';
    } else {
      return 'packeta';
    }
  }

  // Prioritate 3: Carrier ID dacă este specificat
  if (carrierId) {
    const cId = String(carrierId).toLowerCase();
    if (['7', '15', 'express', 'sameday'].includes(cId)) return 'sameday';
    if (['packeta', '0', 'zbox'].includes(cId)) return 'packeta';
  }

  // Default fallback: numeric -> packeta, altfel -> sameday
  return isNaN(Number(cleanAwb)) ? 'sameday' : 'packeta';
}

/**
 * Resolves tracking status by detecting the courier (Sameday vs Packeta)
 * and falling back to the other courier if the primary attempt fails.
 */
export async function resolveAwbTracking(
  trackingNumber: string, 
  carrierId?: string | null,
  country?: string | null,
  packetaPacketId?: string | null
) {
  const cleanAwb = trackingNumber.trim();
  const packetIdForPacketa = packetaPacketId ? String(packetaPacketId).replace(/^Z/i, '').trim() : (cleanAwb.startsWith('Z') ? cleanAwb.replace(/^Z/, '') : cleanAwb);
  const primaryCourier = detectPrimaryCourier(cleanAwb, country, carrierId);

  const isDefinitiveSameday = /^(1ONB|2ONB|[A-Z0-9]*ONB)/i.test(cleanAwb);
  const isDefinitivePacketa = /^Z\d+/i.test(cleanAwb) || /^\d{7,12}$/.test(cleanAwb);
  const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);

  // 1. Încearcă curierul primar determinat inteligent
  if (primaryCourier === 'sameday' && hasNativeSameday) {
    try {
      const data = await getSamedayAwbStatus(cleanAwb);
      if (data && !data.error && !data.failed) return data;
      
      // Dacă Sameday a returnat eroare/colet negăsit, încearcă fallback Packeta DOAR dacă nu e clar cod Sameday
      if (!isDefinitiveSameday) {
        try {
          const packetaData = await getPacketStatus(packetIdForPacketa);
          if (packetaData && !packetaData.error) return packetaData;
        } catch {
          // Păstrează datele originale
        }
      }
      return data;
    } catch (err: any) {
      if (!isDefinitiveSameday) {
        console.warn(`[TRACKING SYNC] Sameday call failed for ${cleanAwb}, falling back to Packeta...`);
        try {
          const packetaData = await getPacketStatus(packetIdForPacketa);
          if (packetaData) return packetaData;
        } catch (fallbackErr: any) {
          console.warn(`[TRACKING SYNC] Packeta fallback also failed for ${cleanAwb}: ${fallbackErr.message}`);
        }
      }
      throw err;
    }
  } else {
    // Primar Packeta
    try {
      if (!/^\d+$/.test(packetIdForPacketa)) {
        if (hasNativeSameday) {
          try {
            const samedayData = await getSamedayAwbStatus(cleanAwb);
            if (samedayData && !samedayData.error) return samedayData;
          } catch {}
        }
        return {
          status: 'error',
          statusText: 'Status indisponibil: lipsește ID-ul numeric al coletului',
          statusCode: null,
          codeText: 'missing_packet_id',
          delivered: false,
          failed: false,
          error: true
        };
      }

      const data = await getPacketStatus(packetIdForPacketa);
      if (data && !data.error && !data.failed) return data;
      
      // Fallback Sameday dacă Packeta eșuează DOAR dacă nu e clar cod Packeta și avem credențiale
      if (!isDefinitivePacketa && hasNativeSameday) {
        try {
          const samedayData = await getSamedayAwbStatus(cleanAwb);
          if (samedayData && !samedayData.error) return samedayData;
        } catch {
          // Păstrează datele originale
        }
      }
      return data;
    } catch (err: any) {
      if (!isDefinitivePacketa && hasNativeSameday) {
        console.warn(`[TRACKING SYNC] Packeta call failed for ${cleanAwb}, falling back to Sameday...`);
        try {
          const samedayData = await getSamedayAwbStatus(cleanAwb);
          if (samedayData && !samedayData.error) return samedayData;
        } catch (fallbackErr: any) {
          console.warn(`[TRACKING SYNC] Sameday fallback also failed for ${cleanAwb}: ${fallbackErr.message}`);
        }
      }
      return {
        status: 'error',
        statusText: `Eroare verificare: ${err?.message || 'Răspuns invalid de la curier'}`,
        statusCode: null,
        codeText: 'courier_error',
        delivered: false,
        failed: false,
        error: true
      };
    }
  }
}

/**
 * Synchronizes tracking status for all undelivered orders with tracking numbers.
 * CRITICAL RULE:
 * Once an order is marked as delivered, it is NEVER checked again!
 */
export async function syncUndeliveredOrdersTracking(limitCount: number = 100): Promise<SyncTrackingResult> {
  console.log('🔄 [TRACKING SYNC] Starting sync for undelivered orders...');

  // 1. Fetch orders that have an AWB and are NOT in terminal states
  const { data: orders, error } = await supabaseAdmin
    .from('orders')
    .select('id, tracking_number, status, carrier_id, addr_country, tracking_metadata, carrier_metadata')
    .not('tracking_number', 'is', null)
    .neq('status', 'delivered')
    .neq('status', 'cancelled')
    .neq('status', 'refunded')
    .order('created_at', { ascending: false })
    .limit(limitCount);

  if (error) {
    console.error('❌ [TRACKING SYNC] Error fetching orders from DB:', error);
    throw new Error(`DB Fetch Error: ${error.message}`);
  }

  if (!orders || orders.length === 0) {
    console.log('ℹ️ [TRACKING SYNC] No orders need tracking sync.');
    return {
      totalChecked: 0,
      updatedCount: 0,
      deliveredCount: 0,
      returnedCount: 0,
      inTransitCount: 0,
      skippedCount: 0,
      errors: []
    };
  }

  const result: SyncTrackingResult = {
    totalChecked: 0,
    updatedCount: 0,
    deliveredCount: 0,
    returnedCount: 0,
    inTransitCount: 0,
    skippedCount: 0,
    errors: []
  };

  // 2. Iterate and check each active order
  for (const order of orders) {
    const rawAwb = order.tracking_number?.trim();
    if (!rawAwb) {
      result.skippedCount++;
      continue;
    }

    // REGULĂ STRICTĂ: dacă comanda este marcată livrată sau metadatele arată livrat, NU se apelează API-ul curierului!
    const meta = order.tracking_metadata;
    const isAlreadyDelivered = 
      order.status?.toLowerCase() === 'delivered' ||
      (meta && (
        meta.delivered === true || 
        meta.statusText?.toLowerCase().includes('livrat') || 
        meta.status?.toLowerCase() === 'delivered'
      ));

    if (isAlreadyDelivered) {
      console.log(`[TRACKING SYNC] Order ${order.id} is already delivered. Skipping external courier API call.`);
      if (order.status?.toLowerCase() !== 'delivered') {
        await supabaseAdmin
          .from('orders')
          .update({ status: 'delivered', updated_at: new Date().toISOString() })
          .eq('id', order.id);
      }
      result.deliveredCount++;
      result.skippedCount++;
      continue;
    }

    result.totalChecked++;

    try {
      const statusData = await resolveAwbTracking(rawAwb, order.carrier_id, order.addr_country, order.carrier_metadata?.packeta_packet_id);

      if (!statusData) {
        result.errors.push({ id: order.id, awb: rawAwb, error: 'No status returned from courier' });
        continue;
      }

      // Determine new order status
      let newStatus: string | null = null;
      if (
        statusData.delivered === true || 
        statusData.statusCode === 7 ||
        statusData.statusText?.toLowerCase().includes('livrat') || 
        statusData.status?.toLowerCase() === 'delivered'
      ) {
        newStatus = 'delivered';
        result.deliveredCount++;
      } else if (statusData.failed) {
        newStatus = 'cancelled';
        result.returnedCount++;
      } else if (statusData.status === 'ok' || statusData.statusText) {
        result.inTransitCount++;
        // If order was pending or processing, promote to shipped
        if (order.status === 'pending' || order.status === 'processing') {
          newStatus = 'shipped';
        }
      }

      // Update in Supabase
      const updatePayload: Record<string, any> = {
        tracking_metadata: statusData,
        updated_at: new Date().toISOString()
      };

      if (newStatus && newStatus !== order.status) {
        updatePayload.status = newStatus;
      }

      const { error: updateError } = await supabaseAdmin
        .from('orders')
        .update(updatePayload)
        .eq('id', order.id);

      if (updateError) {
        console.error(`❌ [TRACKING SYNC] Failed to update DB for order ${order.id}:`, updateError);
        result.errors.push({ id: order.id, awb: rawAwb, error: updateError.message });
      } else {
        result.updatedCount++;
        console.log(`✅ [TRACKING SYNC] Order ${order.id} synced: ${statusData.statusText || 'OK'}${newStatus ? ` -> ${newStatus}` : ''}`);
      }
    } catch (err: any) {
      console.error(`⚠️ [TRACKING SYNC] Failed to check status for AWB ${rawAwb}:`, err.message);
      result.errors.push({ id: order.id, awb: rawAwb, error: err.message || 'Tracking check failed' });
    }

    // Polite 200ms delay between courier requests to respect API rate limits
    await new Promise(r => setTimeout(r, 200));
  }

  console.log('🏁 [TRACKING SYNC] Completed.', result);
  return result;
}
