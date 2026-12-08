import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateInvoicePdf } from '@/lib/invoice';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { getWeVinoFullConfig } from '@/lib/wevino-settings';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  // 🛡️ NEXT 15/16 FIX: params must be awaited
  const { id: orderId } = await params;

  const biz = await getWeVinoFullConfig();
  const supplierInfo = {
    name: biz.brandName,
    founderName: biz.founderName,
    website: biz.siteUrl.replace(/^https?:\/\//i, ''),
    street: biz.street,
    postalCode: biz.postalCode,
    city: biz.city,
    country: biz.country,
    address: [biz.street, `${biz.postalCode} ${biz.city}`.trim(), biz.country].filter(Boolean).join(', '),
    email: biz.contactEmail || biz.replyToEmail,
    phone: biz.phone,
    vatNumber: biz.bceNumber,
    iban: biz.sepaIban,
    bic: biz.sepaBic,
    beneficiary: biz.sepaBeneficiary,
    vatRatePercent: biz.vatRatePercent,
  };

  try {
    // 🛡️ EXAMPLE INVOICE HANDLING
    if (orderId === 'EXAMPLE') {
      const pdfBuffer = await generateInvoicePdf({
        id: 'WV-EXAMPLE-0001',
        supplier: supplierInfo,
        date: new Date().toLocaleDateString('fr-BE'),
        currency: 'EUR',
        subtotal: 200,
        subtotalExcl: 165.29,
        shipping: 12,
        shippingExcl: 9.92,
        discount: 0,
        totalExcl: 175.21,
        vatAmount: 36.79,
        total: 212,
        vatRatePercent: biz.vatRatePercent,
        locale: 'fr',
        paymentMethod: 'online',
        paymentStatus: 'paid',
        receiveMethod: 'delivery',
        parcelCount: 1,
        customer: {
          name: 'Jean Dupont (Exemple)',
          companyName: 'Brasserie du Centre SRL',
          vatNumber: 'BE 0123.456.789',
          firstName: 'Jean',
          lastName: 'Dupont',
          email: 'client@wevino.be',
          phone: '+32 53 00 00 00',
          address: 'Stationsstraat 1, 1770 Liedekerke, BE',
          billingAddress: 'Stationsstraat 1, 1770 Liedekerke, BE',
          deliveryAddress: 'Stationsstraat 1, 1770 Liedekerke, BE',
          addr_line1: 'Stationsstraat 1',
          addr_city: 'Liedekerke',
          addr_zip: '1770',
          addr_country: 'BE',
        },
        items: [
          { name: 'Château Le Puy — Barthélemy 2019', quantity: 1, price: 120 },
          { name: 'Domaine Coffinet-Duvernay — Chassagne-Montrachet 2021', quantity: 1, price: 80 },
        ],
        trackingNumber: 'AWB123456789'
      });

      return new NextResponse(new Uint8Array(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="Invoice-Example.pdf"',
        },
      });
    }

    // 1. Fetch order data from Supabase
    // STRATEGY: We first search by payment_intent_id (as it's a text column) 
    // to avoid Postgres throwing an error if orderId is not a valid UUID format.
    
    const { data: initialOrder, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('payment_intent_id', orderId)
      .maybeSingle();

    let order = initialOrder;

    // FALLBACK 1: If not found and it looks like a UUID, search by internal ID
    if (!order && !error && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) {
      const { data: uuidOrder } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .maybeSingle();
      
      order = uuidOrder;
    }

    // FALLBACK 2: Search for the sequential ID (WEVINO-xxxx) in the receipt_url
    if (!order && !error) {
      const { data: matchedOrder } = await supabaseAdmin
        .from('orders')
        .select('*')
        .ilike('receipt_url', `%${orderId}%`)
        .maybeSingle();
      
      order = matchedOrder;
    }

    if (error) {
      console.error('❌ [ADMIN PDF API] Database Error:', error);
      return NextResponse.json({ error: `Database error: ${error.message}` }, { status: 500 });
    }

    if (!order) {
      // LAST RESORT: Try to find ANY order to see if we are even connected correctly
      const { data: anyOrder } = await supabaseAdmin.from('orders').select('id').limit(1);
      console.warn('⚠️ [ADMIN PDF API] Order not found. Connectivity check:', anyOrder ? 'Connected' : 'No rows in table');
      
      return NextResponse.json({ 
        error: 'Order not found.',
        details: `Searched ID: ${orderId}. DB Connection: ${anyOrder ? 'Active' : 'Empty'}`
      }, { status: 404 });
    }

    // 2. Format data for the PDF generator
    const displayId =
      (order.receipt_url && order.receipt_url.includes('/')
        ? order.receipt_url.split('/').slice(-2, -1)[0]
        : order.payment_intent_id || order.receipt_url) || order.id;

    const carrierMeta = (order.carrier_metadata || {}) as Record<string, unknown>;
    const orderMeta = (order.metadata || {}) as Record<string, unknown>;
    const authTotals = ((carrierMeta.authTotals || orderMeta.authTotals || {}) as Record<string, unknown>);
    const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
    const num = (v: unknown): number | undefined =>
      typeof v === 'number' && Number.isFinite(v) ? v : undefined;

    const vatRatePercent = Number.isFinite(Number(authTotals.vatRatePercent))
      ? Number(authTotals.vatRatePercent)
      : biz.vatRatePercent || 21;

    const receiveMethod =
      carrierMeta.receiveMethod === 'pickup' ||
      order.shipping_type === 'pudo' ||
      order.carrier_id === 'pickup'
        ? 'pickup'
        : 'delivery';

    const companyName =
      str(carrierMeta.companyName) || str(orderMeta.companyName) || str(order.addr_line2) || null;
    const vatNumber = str(carrierMeta.vatNumber) || str(orderMeta.vatNumber) || null;

    const billingStreet = str(carrierMeta.billingStreet) || str(orderMeta.billingStreet) || str(order.addr_line1);
    const billingCity = str(carrierMeta.billingCity) || str(orderMeta.billingCity) || str(order.addr_city);
    const billingZip = str(carrierMeta.billingPostalCode) || str(orderMeta.billingPostalCode) || str(order.addr_zip);
    const billingCountry = str(carrierMeta.billingCountry) || str(orderMeta.billingCountry) || str(order.addr_country, 'BE');
    const billingAddress = [billingStreet, `${billingZip} ${billingCity}`.trim(), billingCountry]
      .filter(Boolean)
      .join(', ');
    const deliveryAddress = [order.addr_line1, `${order.addr_zip || ''} ${order.addr_city || ''}`.trim(), order.addr_country]
      .filter(Boolean)
      .join(', ');

    const shippingVal = Number(order.shipping_amount ?? carrierMeta.shipping_cost ?? 0);
    let couponCode =
      str(authTotals.couponCode) ||
      str(carrierMeta.couponCode) ||
      str(carrierMeta.coupon_code) ||
      str(orderMeta.couponCode) ||
      null;
    if (!couponCode && order.coupon_id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(order.coupon_id))) {
      const { data: couponRow } = await supabaseAdmin
        .from('coupons')
        .select('code')
        .eq('id', order.coupon_id)
        .maybeSingle();
      if (couponRow?.code) {
        couponCode = String(couponRow.code);
      }
    }

    const pdfData = {
      id: displayId,
      supplier: supplierInfo,
      date: new Date(order.created_at).toLocaleDateString('fr-BE'),
      currency: order.currency || 'EUR',
      total: Number(order.total_amount ?? 0),
      subtotal: Number(order.subtotal ?? 0),
      subtotalExcl: num(authTotals.subtotalExclEur),
      shipping: shippingVal,
      shippingExcl: num(authTotals.shippingExclEur),
      totalExcl: num(authTotals.totalExclEur),
      vatAmount: num(authTotals.vatAmountEur),
      vatRatePercent,
      discount: Number(order.discount_total || 0),
      discountExcl: num(authTotals.discountExclEur),
      couponCode,
      couponFreeShipping: Boolean(authTotals.couponFreeShipping),
      locale: order.locale || 'fr',
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status || (order.status === 'processing' ? 'paid' : 'pending'),
      receiveMethod,
      parcelCount: Number(carrierMeta.parcelCount || orderMeta.parcelCount || 1),
      priorityProcessing: order.priority_processing || false,
      giftPackaging: order.gift_packaging || false,
      isGift: Boolean(order.gift_packaging || orderMeta.isGift),
      giftMessage: order.gift_message || str(orderMeta.giftMessage) || null,
      requestOwc: Boolean(carrierMeta.requestOwc || orderMeta.requestOwc),
      notes: order.notes || null,
      cardDiscount: Number(carrierMeta.card_discount || 0),
      customer: {
        name: `${order.customer_firstname || ''} ${order.customer_lastname || ''}`.trim() || order.customer_name || 'Client',
        companyName,
        vatNumber,
        firstName: order.customer_firstname,
        lastName: order.customer_lastname,
        email: order.customer_email,
        phone: order.customer_phone,
        address: billingAddress || deliveryAddress,
        billingAddress: billingAddress || deliveryAddress,
        deliveryAddress,
        addr_line1: order.addr_line1,
        addr_city: order.addr_city,
        addr_zip: order.addr_zip,
        addr_country: order.addr_country,
      },
      trackingNumber: order.tracking_number
    };

    // 2b. Enrich items: normalize names only (no images on invoice)
    const rawItems = Array.isArray(order.items) ? (order.items as Record<string, unknown>[]) : [];
    const enrichedItems = rawItems.map((item) => {
      const loc = ['fr', 'nl', 'en', 'de'].includes(String(order.locale || '').toLowerCase()) ? String(order.locale).toLowerCase() : 'fr';
      const itemNameObj = typeof item.name === 'object' && item.name !== null ? (item.name as Record<string, unknown>) : null;
      let name = itemNameObj
        ? String(itemNameObj[loc] || itemNameObj['fr'] || itemNameObj['en'] || itemNameObj['nl'] || itemNameObj['de'] || 'Wine')
        : String(item.name || 'Wine');

      const selectedVariant = typeof item.selectedVariant === 'object' && item.selectedVariant !== null
        ? (item.selectedVariant as Record<string, unknown>)
        : null;
      const variantRaw = selectedVariant?.name ?? item.variant ?? null;
      const variantObj = typeof variantRaw === 'object' && variantRaw !== null
        ? (variantRaw as Record<string, unknown>)
        : null;
      const variantStr = variantObj
        ? String(variantObj[loc] || variantObj['fr'] || variantObj['en'] || Object.values(variantObj)[0] || '')
        : String(variantRaw || '');

      const hasVariantInName = variantStr && (
        name.includes(`(${variantStr})`) ||
        name.toLowerCase().includes(`(${variantStr.toLowerCase()})`)
      );

      if (variantStr && !hasVariantInName) {
        name = `${name} (${variantStr})`;
      }

      return { ...item, name, image: '' };
    });

    // 3. Generate PDF
    const pdfBuffer = await generateInvoicePdf({ ...pdfData, items: enrichedItems });

    const customerName = pdfData.customer.name || 'Client';
    const safeCustomerName = customerName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60) || 'Client';
    const safeOrderId = String(pdfData.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || 'Order';

    // 4. Return as PDF stream
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="Invoice-${safeOrderId}-${safeCustomerName}.pdf"`,
      },
    });

  } catch (err: unknown) {
    console.error('❌ [ADMIN PDF API] Error:', err);
    return NextResponse.json({ error: 'Error generating invoice.' }, { status: 500 });
  }
}
