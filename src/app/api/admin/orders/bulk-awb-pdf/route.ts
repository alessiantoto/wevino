import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getSamedayAwbPdf } from '@/lib/sameday-api';
import { getPacketaAwbPdf } from '@/lib/packeta-api';
import { PDFDocument } from 'pdf-lib';
import { isAdminAuthorized } from '@/app/actions/admin-auth';

export async function GET(request: Request) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get('ids');

    if (!idsParam) {
      return NextResponse.json({ error: 'No order IDs provided.' }, { status: 400 });
    }

    const ids = idsParam.split(',').map(id => id.trim()).filter(Boolean);
    if (ids.length === 0) {
      return NextResponse.json({ error: 'No valid order IDs provided.' }, { status: 400 });
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const uuids = ids.filter(id => uuidRegex.test(id));
    const nonUuids = ids.filter(id => !uuidRegex.test(id));

    const ordersMap = new Map<string, any>();

    if (uuids.length > 0) {
      const { data: uuidOrders } = await supabaseAdmin
        .from('orders')
        .select('id, tracking_number, carrier_metadata')
        .in('id', uuids);
      if (uuidOrders) {
        uuidOrders.forEach(o => ordersMap.set(o.id, o));
      }
    }

    if (nonUuids.length > 0) {
      for (const rawId of nonUuids) {
        const safeRef = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
        if (!safeRef) continue;
        const { data: matchedOrder } = await supabaseAdmin
          .from('orders')
          .select('id, tracking_number, carrier_metadata')
          .or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`)
          .maybeSingle();
        if (matchedOrder) {
          ordersMap.set(matchedOrder.id, matchedOrder);
        }
      }
    }

    const orders = Array.from(ordersMap.values());

    if (orders.length === 0) {
      return NextResponse.json({ error: 'Orders not found.' }, { status: 404 });
    }

    const mergedPdf = await PDFDocument.create();
    let hasAddedPages = false;
    const hasNativeSameday = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);

    for (const order of orders) {
      if (!order.tracking_number) continue;

      const trackingNumber = order.tracking_number;
      const isLikelySameday = hasNativeSameday && isNaN(Number(trackingNumber)) && !trackingNumber.toUpperCase().startsWith('Z');

      try {
        let pdfData: Uint8Array | ArrayBuffer;
        if (isLikelySameday) {
          pdfData = await getSamedayAwbPdf(trackingNumber);
        } else {
          let packetId = order.carrier_metadata?.packeta_packet_id;
          if (!packetId && trackingNumber.startsWith('Z')) {
            packetId = trackingNumber.replace(/^Z/i, '');
          } else if (!packetId && /^\d+$/.test(trackingNumber)) {
            packetId = trackingNumber;
          }
          if (!packetId) {
            console.warn(`[BULK AWB PDF] Skipping order ${order.id}: missing packetId`);
            continue;
          }
          const courierNum = order.carrier_metadata?.courier_tracking_number || (trackingNumber.startsWith('Z') ? null : trackingNumber);
          pdfData = await getPacketaAwbPdf(packetId, courierNum);
        }
        const pdfDoc = await PDFDocument.load(pdfData);
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
        hasAddedPages = true;
      } catch (err) {
        console.error(`Error fetching AWB PDF for order ${order.id}:`, err);
        // Continue with next order
      }
    }

    if (!hasAddedPages) {
      return NextResponse.json({ error: 'Could not generate AWB PDFs for the selected orders.' }, { status: 400 });
    }

    const mergedPdfBytes = await mergedPdf.save();

    return new NextResponse(Buffer.from(mergedPdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="awbs_bulk_${new Date().getTime()}.pdf"`,
      },
    });
  } catch (err: any) {
    console.error('❌ [ADMIN BULK AWB PDF API] Error:', err);
    return NextResponse.json({ error: 'Error generating bulk AWB PDF.' }, { status: 500 });
  }
}
