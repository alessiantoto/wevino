/**
 * Oblio API v2 Invoicing Integration
 * Environment variables:
 * - OBLIO_EMAIL
 * - OBLIO_SECRET
 * - OBLIO_CIF
 * - OBLIO_SERIES_NAME=WEVINO
 */

interface OblioTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

/**
 * Fetches Bearer access token for Oblio REST API
 * Conform: https://www.oblio.eu/api#authorize
 */
async function getOblioAccessToken(): Promise<string> {
  const email = process.env.OBLIO_EMAIL?.trim();
  const secret = process.env.OBLIO_SECRET?.trim();

  if (!email || !secret) {
    throw new Error(
      'Incomplete Oblio configuration. Please add OBLIO_EMAIL and OBLIO_SECRET to environment variables.'
    );
  }

  // Reuse cached token if still valid
  const now = Date.now();
  if (cachedToken && tokenExpiresAt > now + 60000) {
    return cachedToken;
  }

  const params = new URLSearchParams();
  params.append('client_id', email);
  params.append('client_secret', secret);

  const response = await fetch('https://www.oblio.eu/api/authorize/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: params.toString(),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ [OBLIO AUTH ERROR]:', response.status, errorText);
    throw new Error(`Oblio authentication failed (${response.status}): ${errorText}`);
  }

  const data: OblioTokenResponse = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = now + (Number(data.expires_in) || 3600) * 1000;

  return cachedToken;
}

export interface OblioIssueInvoiceResult {
  success: boolean;
  seriesName?: string;
  number?: string;
  link?: string;
  einvoiceStatus?: string;
  error?: string;
}

/**
 * Issues a fiscal invoice in Oblio from store order data
 * Conform: https://www.oblio.eu/api#docs_issue
 */
export async function issueOblioInvoice(order: any): Promise<OblioIssueInvoiceResult> {
  const cif = process.env.OBLIO_CIF?.trim();
  const seriesName = process.env.OBLIO_SERIES_NAME?.trim() || 'WEVINO';

  if (!cif) {
    throw new Error('Missing company VAT / Tax ID. Configure OBLIO_CIF in environment variables.');
  }

  const token = await getOblioAccessToken();

  // Extract official order reference
  const displayOrderId = order.receipt_url?.match(/[A-Z0-9]+-\d{4}-\d{6}/)?.[0]
    || order.receipt_url?.match(/(WEVINO|[A-Z0-9]+)-[A-Za-z0-9-]+/)?.[0]
    || (typeof order.id === 'string' && !order.id.includes('-') === false ? order.id : null)
    || order.receipt_url?.split('/').slice(-2, -1)[0]
    || order.payment_intent_id
    || order.id;

  // Prepare customer details
  const customerName = `${order.customer_firstname || ''} ${order.customer_lastname || ''}`.trim() || order.customer || 'Customer';
  const customerEmail = order.customer_email || order.customerEmail || '';
  const customerPhone = order.customer_phone || order.customerPhone || '';
  const address = `${order.addr_line1 || ''} ${order.addr_line2 || ''}`.trim() || 'Belgium';
  const city = order.addr_city || 'Liedekerke';
  const state = order.addr_county || order.addr_city || 'Vlaams-Brabant';
  const country = order.addr_country || 'BE';

  // Parse order items
  let rawItems = order.items || [];
  if (typeof rawItems === 'string') {
    try {
      rawItems = JSON.parse(rawItems);
    } catch {
      rawItems = [];
    }
  }

  const products = (Array.isArray(rawItems) ? rawItems : []).map((item: any) => {
    let name = typeof item.name === 'object'
      ? (item.name?.fr || item.name?.en || item.name?.nl || 'Wine')
      : (item.name || item.title || 'Wine');

    const variant = item.selectedVariant?.name || item.variant || '';
    if (variant && typeof variant === 'string' && !name.includes(variant)) {
      name = `${name} (${variant})`;
    }

    const qty = Number(item.quantity || item.q || 1);
    const unitPrice = Number(item.price || item.unitPrice || 0);

    return {
      name: name.substring(0, 200),
      code: String(item.id || item.productId || '').substring(0, 50),
      measuringUnit: 'pcs',
      currency: (order.currency || 'EUR').toUpperCase(),
      quantity: qty > 0 ? qty : 1,
      price: unitPrice > 0 ? unitPrice : 0,
      vatName: 'TVA 21%',
      vatPercentage: 21,
      vatIncluded: 1,
      productType: 'Goods',
      save: 1,
    };
  });

  // Add shipping line if paid
  const shippingCost = Number(order.shipping_amount ?? order.shipping_cost ?? order.carrier_metadata?.shipping_cost ?? 0);
  if (shippingCost > 0) {
    products.push({
      name: 'Courier shipping service',
      code: 'SHIPPING',
      measuringUnit: 'pcs',
      currency: (order.currency || 'EUR').toUpperCase(),
      quantity: 1,
      price: Math.round(shippingCost * 100) / 100,
      vatName: 'TVA 21%',
      vatPercentage: 21,
      vatIncluded: 1,
      productType: 'Service',
      save: 0,
    });
  }

  // Optional order add-ons
  if (order.priority_processing) {
    products.push({
      name: 'Priority Order Processing',
      code: 'PRIORITY_PROCESSING',
      measuringUnit: 'pcs',
      currency: (order.currency || 'EUR').toUpperCase(),
      quantity: 1,
      price: Math.round(Number(order.priority_cost || 2.50) * 100) / 100,
      vatName: 'TVA 21%',
      vatPercentage: 21,
      vatIncluded: 1,
      productType: 'Service',
      save: 0,
    });
  }

  if (order.gift_packaging) {
    products.push({
      name: 'Gift Packaging Service',
      code: 'GIFT_PACKAGING',
      measuringUnit: 'pcs',
      currency: (order.currency || 'EUR').toUpperCase(),
      quantity: 1,
      price: Math.round(Number(order.gift_cost || 5.00) * 100) / 100,
      vatName: 'TVA 21%',
      vatPercentage: 21,
      vatIncluded: 1,
      productType: 'Service',
      save: 0,
    });
  }

  // Discounts (coupon + card discount)
  const cardDiscount = Number(order.carrier_metadata?.card_discount || 0);
  const totalDiscount = Number(order.discount_total || 0) + cardDiscount;
  if (totalDiscount > 0) {
    products.push({
      name: 'Promotional / Coupon Discount',
      discount: Math.round(totalDiscount * 100) / 100,
      discountType: 'valoric',
      discountAllAbove: 1,
    } as any);
  }

  // Fallback line if no parsed items
  if (products.length === 0) {
    products.push({
      name: `Online store order #${displayOrderId}`,
      code: 'ORDER',
      measuringUnit: 'pcs',
      currency: (order.currency || 'EUR').toUpperCase(),
      quantity: 1,
      price: Number(order.total_amount || order.total || 0),
      vatName: 'TVA 21%',
      vatPercentage: 21,
      vatIncluded: 1,
      productType: 'Goods',
      save: 0,
    });
  }

  // Payment collection method
  const isCod = order.payment_method === 'cod' || order.payment_method === 'pickup_pay';
  const collectData = isCod
    ? { type: 'Cash on delivery' }
    : { type: 'Card', documentNumber: order.payment_intent_id || order.receipt_url?.split('/').slice(-2, -1)[0] || '' };

  const payload: Record<string, any> = {
    cif: cif,
    seriesName: seriesName,
    orderNumber: String(displayOrderId),
    language: 'EN',
    currency: (order.currency || 'EUR').toUpperCase(),
    precision: 2,
    sendEmail: 0,
    spvExtern: 0,
    client: {
      name: customerName,
      address: address,
      city: city,
      state: state,
      country: country,
      email: customerEmail,
      phone: customerPhone,
      vatPayer: false,
      save: 1,
    },
    collect: collectData,
    products: products,
    internalNote: `Store order #${displayOrderId}`,
    mentions: `Online order #${displayOrderId}. Payment method: ${isCod ? 'Cash / On pickup' : 'Online card payment'}.`,
  };

  const response = await fetch('https://www.oblio.eu/api/docs/invoice', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const resData = await response.json();

  if (!response.ok || (resData.status && resData.status >= 400)) {
    console.error('❌ [OBLIO ISSUE ERROR]:', resData);
    return {
      success: false,
      error: resData.statusMessage || resData.error || resData.message || 'Error issuing Oblio invoice',
    };
  }

  const invoiceData = resData.data || {};

  return {
    success: true,
    seriesName: invoiceData.seriesName || seriesName,
    number: String(invoiceData.number || ''),
    link: invoiceData.link || '',
    einvoiceStatus: 'Issued',
  };
}

/**
 * Checks Oblio API connectivity by listing configured companies.
 */
export async function testOblioConnection(): Promise<{ success: boolean; companyName?: string; error?: string }> {
  try {
    const token = await getOblioAccessToken();
    const response = await fetch('https://www.oblio.eu/api/nomenclature/companies', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const err = await response.text();
      return { success: false, error: err };
    }

    const data = await response.json();
    const companies = data.data || [];
    const configuredCif = process.env.OBLIO_CIF?.trim().replace(/\s+/g, '').toUpperCase();
    const matched = companies.find((c: any) => c.cif?.replace(/\s+/g, '').toUpperCase() === configuredCif);

    return {
      success: true,
      companyName: matched?.company || companies[0]?.company || 'Connected company',
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Checks if Oblio credentials are configured in environment variables.
 */
export function isOblioConfigured(): boolean {
  return Boolean(
    process.env.OBLIO_EMAIL &&
    process.env.OBLIO_SECRET &&
    process.env.OBLIO_CIF
  );
}
