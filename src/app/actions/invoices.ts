'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { issueOblioInvoice, isOblioConfigured, testOblioConnection } from '@/lib/oblio-api';

export async function checkOblioStatusAction() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  const configured = isOblioConfigured();
  let connectionStatus: { success: boolean; companyName?: string; error?: string } | null = null;

  if (configured) {
    connectionStatus = await testOblioConnection();
  }

  return {
    success: true,
    configured: configured,
    cif: process.env.OBLIO_CIF ? `${process.env.OBLIO_CIF.substring(0, 4)}****` : null,
    series: process.env.OBLIO_SERIES_NAME || 'WEVINO',
    connected: connectionStatus?.success || false,
    companyName: connectionStatus?.companyName || null,
    connectionError: connectionStatus?.error || null,
  };
}

export async function emitOblioInvoiceAction(orderId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  if (!isOblioConfigured()) {
    return {
      success: false,
      error: 'Oblio is not configured. Add OBLIO_EMAIL, OBLIO_SECRET and OBLIO_CIF to environment variables (.env.local).',
    };
  }

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let query = supabaseAdmin.from('orders').select('*');

    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      const safeRef = String(orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeRef) return { success: false, error: 'Invalid order reference.' };
      query = query.or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`);
    }

    const { data: order, error: fetchErr } = await query.maybeSingle();

    if (fetchErr || !order) {
      return { success: false, error: 'Order not found in database.' };
    }

    const result = await issueOblioInvoice(order);

    if (result.success) {
      // Save Oblio invoice reference to database
      const existingMeta = (order.tracking_metadata || {}) as Record<string, any>;
      const oblioInfo = {
        seriesName: result.seriesName,
        number: result.number,
        link: result.link,
        einvoiceStatus: result.einvoiceStatus,
        emittedAt: new Date().toISOString(),
      };

      await supabaseAdmin
        .from('orders')
        .update({
          tracking_metadata: {
            ...existingMeta,
            oblio_invoice: oblioInfo,
          },
        })
        .eq('id', order.id);

      return {
        success: true,
        seriesName: result.seriesName,
        number: result.number,
        link: result.link,
        einvoiceStatus: result.einvoiceStatus,
      };
    } else {
      return {
        success: false,
        error: result.error || 'Error issuing invoice in Oblio.',
      };
    }
  } catch (err: any) {
    console.error('emitOblioInvoiceAction error:', err);
    return { success: false, error: err.message || 'Unknown error.' };
  }
}
