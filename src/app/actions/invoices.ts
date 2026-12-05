'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { issueOblioInvoice, isOblioConfigured, testOblioConnection } from '@/lib/oblio-api';

export async function checkOblioStatusAction() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Neautorizat' };

  const configured = isOblioConfigured();
  let connectionStatus: { success: boolean; companyName?: string; error?: string } | null = null;

  if (configured) {
    connectionStatus = await testOblioConnection();
  }

  return {
    success: true,
    configured: configured,
    cif: process.env.OBLIO_CIF ? `${process.env.OBLIO_CIF.substring(0, 4)}****` : null,
    series: process.env.OBLIO_SERIES_NAME || 'PRIMERA',
    connected: connectionStatus?.success || false,
    companyName: connectionStatus?.companyName || null,
    connectionError: connectionStatus?.error || null,
  };
}

export async function emitOblioInvoiceAction(orderId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Neautorizat' };

  if (!isOblioConfigured()) {
    return {
      success: false,
      error: 'Oblio nu este configurat. Adaugă OBLIO_EMAIL, OBLIO_SECRET și OBLIO_CIF în variabilele de mediu (.env.local).',
    };
  }

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let query = supabaseAdmin.from('orders').select('*');

    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      query = query.or(`payment_intent_id.eq.${orderId},receipt_url.ilike.%${orderId}%`);
    }

    const { data: order, error: fetchErr } = await query.maybeSingle();

    if (fetchErr || !order) {
      return { success: false, error: 'Comanda nu a fost găsită în baza de date.' };
    }

    const result = await issueOblioInvoice(order);

    if (result.success) {
      // Salvează referința facturii Oblio în baza de date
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
        error: result.error || 'Eroare la emiterea facturii în Oblio.',
      };
    }
  } catch (err: any) {
    console.error('emitOblioInvoiceAction error:', err);
    return { success: false, error: err.message || 'Eroare necunoscută.' };
  }
}
