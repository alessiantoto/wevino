import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getSamedayAwbPdf } from '@/lib/sameday-api';
import { getPacketaAwbPdf } from '@/lib/packeta-api';
import { detectPrimaryCourier } from '@/lib/tracking-sync';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { formatAwbPdf, AwbPrintFormat } from '@/lib/pdf-awb-formatter';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: orderId } = await params;
  const format = (req.nextUrl.searchParams.get('format') || 'original') as AwbPrintFormat;

  try {
    // Robust lookup: prefer UUID, fallback to payment_intent_id / receipt_url
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);

    let order: { tracking_number: string | null; carrier_id: string | number | null; addr_country?: string | null; carrier_metadata?: any } | null = null;

    if (isUuid) {
      const { data } = await supabaseAdmin
        .from('orders')
        .select('tracking_number, carrier_id, addr_country, carrier_metadata')
        .eq('id', orderId)
        .maybeSingle();
      order = data;
    } else {
      // Try payment_intent_id first
      const { data: byPi } = await supabaseAdmin
        .from('orders')
        .select('tracking_number, carrier_id, addr_country, carrier_metadata')
        .eq('payment_intent_id', orderId)
        .maybeSingle();
      if (byPi) {
        order = byPi;
      } else {
        // Try receipt_url contains orderId (PRIMERA-xxx)
        const { data: byUrl } = await supabaseAdmin
          .from('orders')
          .select('tracking_number, carrier_id, addr_country, carrier_metadata')
          .ilike('receipt_url', `%${orderId}%`)
          .maybeSingle();
        order = byUrl;
      }
    }

    if (!order || !order.tracking_number) {
      return NextResponse.json({ error: 'Comanda nu are un AWB generat.' }, { status: 404 });
    }

    const trackingNumber = order.tracking_number;
    const carrierId = String(order.carrier_id || '');

    // Detecție inteligentă Sameday vs Packeta: dacă nu avem credențiale native Sameday în env, se apelează Packeta
    const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);
    const isSamedayNative = hasNativeSameday && detectPrimaryCourier(trackingNumber, order.addr_country, carrierId) === 'sameday';

    if (!isSamedayNative) {
      // Packeta logic: prioritize the direct carrier shipping label (Sameday, FAN Courier, Cargus)
      let packetId = order.carrier_metadata?.packeta_packet_id;
      if (!packetId && trackingNumber.startsWith('Z')) {
        packetId = trackingNumber.replace(/^Z/i, '');
      } else if (!packetId && /^\d+$/.test(trackingNumber)) {
        packetId = trackingNumber;
      }

      if (!packetId) {
        return NextResponse.json({ 
          error: 'ID-ul de pachet lipsește pentru acest AWB vechi. Vă rugăm apăsați "Șterge AWB" și apoi "Generează AWB" pentru a emite eticheta curierului.' 
        }, { status: 400 });
      }

      const courierNum = order.carrier_metadata?.courier_tracking_number || (trackingNumber.startsWith('Z') ? null : trackingNumber);

      const rawPdf = await getPacketaAwbPdf(packetId, courierNum);
      const pdfBuffer = await formatAwbPdf(rawPdf, format);
      return new NextResponse(pdfBuffer as any, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="awb_${trackingNumber}.pdf"`,
        },
      });
    }

    const rawPdf = await getSamedayAwbPdf(trackingNumber);
    const pdfBuffer = await formatAwbPdf(Buffer.from(rawPdf), format);

    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="sameday_awb_${trackingNumber}.pdf"`,
      },
    });
  } catch (err: any) {
    console.error('❌ [ADMIN AWB PDF API] Error:', err);
    return NextResponse.json({ error: 'Eroare la preluarea PDF-ului AWB.' }, { status: 500 });
  }
}
