import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { resolveAwbTracking } from '@/lib/tracking-sync';
import { isAdminAuthorized } from '@/app/actions/admin-auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }

  const { id: orderId } = await params;

  try {
    // 1. Get order with tracking number
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let order: { tracking_number: string | null; carrier_id?: string | null; addr_country?: string | null; status?: string | null; tracking_metadata?: any; carrier_metadata?: any } | null = null;
    let error = null;

    if (isUuid) {
      const res = await supabaseAdmin
        .from('orders')
        .select('tracking_number, carrier_id, addr_country, status, tracking_metadata, carrier_metadata')
        .eq('id', orderId)
        .maybeSingle();
      order = res.data;
      error = res.error;
    } else {
      const byPi = await supabaseAdmin
        .from('orders')
        .select('tracking_number, carrier_id, addr_country, status, tracking_metadata, carrier_metadata')
        .eq('payment_intent_id', orderId)
        .maybeSingle();
      if (byPi.data) {
        order = byPi.data;
      } else {
        const byUrl = await supabaseAdmin
          .from('orders')
          .select('tracking_number, carrier_id, addr_country, status, tracking_metadata, carrier_metadata')
          .ilike('receipt_url', `%${orderId}%`)
          .maybeSingle();
        order = byUrl.data;
        error = byUrl.error;
      }
    }

    if (error || !order || !order.tracking_number) {
      return NextResponse.json({ error: 'This order does not have a generated AWB yet.' }, { status: 404 });
    }

    // Strict rule: once marked delivered, do not query the carrier API again
    if (
      order.status?.toLowerCase() === 'delivered' ||
      (order.tracking_metadata && (
        order.tracking_metadata.delivered === true || 
        order.tracking_metadata.statusText?.toLowerCase().includes('livrat') ||
        order.tracking_metadata.status?.toLowerCase() === 'delivered'
      ))
    ) {
      return NextResponse.json(order.tracking_metadata || {
        status: 'ok',
        statusText: 'Delivered',
        delivered: true
      });
    }

    // 2. Fetch tracking status using intelligent Sameday vs Packeta detection
    const trackingNumber = order.tracking_number;
    let status;

    try {
      status = await resolveAwbTracking(
        trackingNumber, 
        order.carrier_id, 
        order.addr_country, 
        order.carrier_metadata?.packeta_packet_id
      );
    } catch {
      status = { error: true, statusText: 'Erreur / Indisponible' };
    }

    // Read-only in GET (never mutate database on a GET request to prevent CSRF via top-level navigation)
    return NextResponse.json(status);

  } catch (err: unknown) {
    console.error('❌ [ADMIN TRACKING API] Error:', err);
    return NextResponse.json({ error: 'Erreur lors de la récupération du statut de livraison.' }, { status: 500 });
  }
}
