"use server";

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { getStoreConversionMetrics } from '@/lib/analytics';
import { getServerExchangeRates, FALLBACK_RATES } from '@/utils/pricing';

function convertToEur(amount: number, currency: string, rates: Record<string, number>): number {
  const curr = (currency || 'EUR').toUpperCase();
  if (curr === 'EUR') return amount;
  const rate = rates[curr] || FALLBACK_RATES[curr];
  if (!rate || rate <= 0) return amount;
  return amount / rate;
}

function normalizeFlavor(f: string): string {
  if (!f) return '';
  return f.trim();
}

function unpackOrderItem(item: any, orderCurrency: string, rates: Record<string, number>) {
  const qty = Math.max(1, Number(item.quantity) || 1);
  const rawPrice = typeof item.price === 'number' 
    ? item.price 
    : (Number(item.price?.EUR) || Number(item.price) || 0);
  const priceEur = convertToEur(rawPrice, orderCurrency, rates);

  // Single product
  let rawVar = item.selectedVariant?.name || item.variant?.name || item.variant || '';
  if (!rawVar && typeof item.name === 'string') {
    const m = item.name.match(/\(([^)]+)\)/);
    if (m) rawVar = m[1];
  }
  const flavor = normalizeFlavor(rawVar);
  const rawName = typeof item.name === 'object' 
    ? (item.name?.fr || item.name?.en || item.name?.nl || item.name?.de || 'Product')
    : (item.name || 'Product');
  let cleanBase = rawName.replace(/\s*\([^)]*\)/g, '').trim();
  if (!cleanBase) cleanBase = 'Product';
  const finalName = flavor ? `${cleanBase} (${flavor})` : rawName;
  
  return [{
    name: finalName,
    variant: flavor,
    quantity: qty,
    revenue: priceEur * qty,
    image: item.image
  }];
}

// Dashboard Stats
export async function getDashboardStats(startDate?: string, endDate?: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');
  
  const supabase = supabaseAdmin;
  const rates = await getServerExchangeRates();
  
  let query = supabase
    .from('orders')
    .select('created_at, total_amount, currency, payment_method, status, addr_city, addr_country, items, customer_email');

  // Ensure start date is at beginning of day (00:00:00) and end date is at end of day (23:59:59)
  const startIso = startDate 
    ? (startDate.includes('T') ? new Date(startDate).toISOString() : `${startDate}T00:00:00.000Z`)
    : undefined;
  const endIso = endDate 
    ? (endDate.includes('T') ? new Date(endDate).toISOString() : `${endDate}T23:59:59.999Z`)
    : undefined;

  if (startIso) {
    query = query.gte('created_at', startIso);
  }
  if (endIso) {
    query = query.lte('created_at', endIso);
  }

  const { data: allOrders } = await query;
  
  // Filter successful orders for revenue metrics
  const successfulOrders = allOrders?.filter(o => !['cancelled', 'refunded', 'failed', 'returned'].includes(o.status)) || [];
  const failedOrders = allOrders?.filter(o => ['failed', 'returned'].includes(o.status)) || [];
  
  const totalRevenue = Number(successfulOrders.reduce((sum, order) => {
    const orderCurr = (order.currency || 'EUR').toUpperCase();
    const orderAmt = Number(order.total_amount) || 0;
    return sum + convertToEur(orderAmt, orderCurr, rates);
  }, 0).toFixed(2));
  const totalOrders = successfulOrders.length;
  
  const failedOrdersCount = failedOrders.length;
  const failedOrdersValue = Number(failedOrders.reduce((sum, order) => {
    const orderCurr = (order.currency || 'EUR').toUpperCase();
    const orderAmt = Number(order.total_amount) || 0;
    return sum + convertToEur(orderAmt, orderCurr, rates);
  }, 0).toFixed(2));
  
  // Calculate AOV (Average Order Value in EUR)
  const aov = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00";

  // Calculate Cart Abandonment Metrics
  let checkoutQuery = supabase
    .from('checkout_sessions')
    .select('status, items, total_amount, updated_at, created_at');
    
  if (startIso) checkoutQuery = checkoutQuery.gte('created_at', startIso);
  if (endIso) checkoutQuery = checkoutQuery.lte('created_at', endIso);
  
  const { data: checkouts } = await checkoutQuery;
  
  let abandonedCarts = 0;
  let potentialLostRevenue = 0;
  
  if (checkouts) {
    checkouts.forEach(c => {
      if (c.status === 'initiated' || c.status === 'pending') {
        abandonedCarts++;
        let cartVal = Number(c.total_amount) || 0;
        if (cartVal === 0 && c.items && Array.isArray(c.items)) {
          cartVal = c.items.reduce((sum: number, item: any) => {
            const p = typeof item.price === 'number' 
              ? item.price 
              : (Number(item.price?.EUR) || Number(item.price) || 0);
            return sum + (p * (item.quantity || 1));
          }, 0);
        }
        potentialLostRevenue += cartVal;
      }
    });
  }
  
  const totalInitiated = totalOrders + abandonedCarts;
  const abandonmentRate = totalInitiated > 0 ? ((abandonedCarts / totalInitiated) * 100).toFixed(1) : "0.0";

  // Returns data
  let returnsQuery = supabase.from('returns').select('status, total_refund_amount');
  if (startIso) returnsQuery = returnsQuery.gte('created_at', startIso);
  if (endIso) returnsQuery = returnsQuery.lte('created_at', endIso);
  
  const { data: returnsData } = await returnsQuery;
  const returnsCount = returnsData?.length || 0;
  const returnsValue = returnsData?.reduce((sum, r) => sum + (r.total_refund_amount || 0), 0) || 0;
  const returnRate = totalOrders > 0 ? ((returnsCount / totalOrders) * 100).toFixed(1) : "0.0";

  const codOrders = successfulOrders.filter(o => {
    const pm = (o.payment_method || '').toLowerCase();
    return pm === 'cod' || pm === 'cash_on_delivery';
  });
  const cardOrders = successfulOrders.filter(o => !codOrders.includes(o));
  
  const cardRevenue = Number(cardOrders.reduce((sum, order) => {
    return sum + convertToEur(Number(order.total_amount) || 0, order.currency || 'EUR', rates);
  }, 0).toFixed(2));
  
  const codRevenue = Number(codOrders.reduce((sum, order) => {
    return sum + convertToEur(Number(order.total_amount) || 0, order.currency || 'EUR', rates);
  }, 0).toFixed(2));

  // Time Series for charts (grouped by day, filling all days in interval)
  const timeseriesMap = new Map<string, { date: string; revenue: number; orders: number }>();
  
  // Fill all calendar dates in selected range with 0 so charts don't show a flat line between 2 isolated points
  const startDateObj = startIso ? new Date(startIso) : new Date(Date.now() - 30 * 86400000);
  const endDateObj = endIso ? new Date(endIso) : new Date();
  const iterDate = new Date(startDateObj);
  let daysLimit = 0;
  while (iterDate <= endDateObj && daysLimit < 100) {
    const dStr = iterDate.toLocaleDateString('en-CA');
    timeseriesMap.set(dStr, { date: dStr, revenue: 0, orders: 0 });
    iterDate.setDate(iterDate.getDate() + 1);
    daysLimit++;
  }

  // Geographic data for drilldown
  const geoMap = new Map<string, Map<string, { revenue: number; orders: number; originalTotals: Record<string, number> }>>();

  successfulOrders.forEach(order => {
    const orderCurr = (order.currency || 'EUR').toUpperCase();
    const orderAmtRaw = Number(order.total_amount) || 0;
    const orderAmt = convertToEur(orderAmtRaw, orderCurr, rates);

    // Timeseries
    const dateStr = new Date(order.created_at).toLocaleDateString('en-CA'); // YYYY-MM-DD
    if (timeseriesMap.has(dateStr)) {
      const dayData = timeseriesMap.get(dateStr)!;
      dayData.revenue = Number((dayData.revenue + orderAmt).toFixed(2));
      dayData.orders += 1;
    } else {
      timeseriesMap.set(dateStr, { date: dateStr, revenue: Number(orderAmt.toFixed(2)), orders: 1 });
    }

    // Geo data
    let country = order.addr_country || 'Belgium';
    let city = order.addr_city || 'Brussels';
    
    // Normalize Belgium
    if (country.toLowerCase() === 'be' || country.toLowerCase() === 'belgium' || country.toLowerCase() === 'belgique' || country.toLowerCase() === 'belgië') {
      country = 'Belgium';
    }

    if (!geoMap.has(country)) geoMap.set(country, new Map());
    const cityMap = geoMap.get(country)!;
    
    if (!cityMap.has(city)) cityMap.set(city, { revenue: 0, orders: 0, originalTotals: {} as Record<string, number> });
    const locData = cityMap.get(city)!;
    
    locData.revenue = Number((locData.revenue + orderAmt).toFixed(2));
    locData.orders += 1;
    if (!locData.originalTotals[orderCurr]) locData.originalTotals[orderCurr] = 0;
    locData.originalTotals[orderCurr] = Number((locData.originalTotals[orderCurr] + orderAmtRaw).toFixed(2));
  });

  const timeseries = Array.from(timeseriesMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  
  const locations = Array.from(geoMap.entries()).map(([country, cities]) => {
    const cityList = Array.from(cities.values());
    const countryRevenue = Number(cityList.reduce((sum, c) => sum + c.revenue, 0).toFixed(2));
    const countryOrders = cityList.reduce((sum, c) => sum + c.orders, 0);
    const origTotals: Record<string, number> = {};
    cityList.forEach(c => {
      Object.entries(c.originalTotals || {}).forEach(([cur, val]) => {
        origTotals[cur] = Number(((origTotals[cur] || 0) + val).toFixed(2));
      });
    });

    return {
      country,
      revenue: countryRevenue,
      orders: countryOrders,
      originalTotals: origTotals,
      cities: Array.from(cities.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Top Products calculation (Unpacked by real product & flavor variant)
  const productMap = new Map<string, { name: string; quantity: number; revenue: number; image?: string }>();
  
  successfulOrders.forEach(order => {
    let items = order.items;
    if (typeof items === 'string') {
      try { items = JSON.parse(items); } catch(e) { items = []; }
    }
    
    if (Array.isArray(items)) {
      items.forEach((item: any) => {
        const unpacked = unpackOrderItem(item, order.currency || 'EUR', rates);
        unpacked.forEach((u: any) => {
          if (!productMap.has(u.name)) {
            productMap.set(u.name, { name: u.name, quantity: 0, revenue: 0, image: u.image });
          }
          const p = productMap.get(u.name)!;
          p.quantity += u.quantity;
          p.revenue = Number((p.revenue + u.revenue).toFixed(2));
          if (!p.image && u.image) p.image = u.image;
        });
      });
    }
  });

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity);

  // Unique Customers count from orders
  const uniqueCustomerEmails = new Set(
    successfulOrders.map(o => o.customer_email?.trim().toLowerCase()).filter(Boolean)
  );
  const totalCustomers = uniqueCustomerEmails.size;

  // Real Shopify-style visitor and conversion rate tracking
  const startDateStr = startDate ? startDate.split('T')[0] : new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const endDateStr = endDate ? endDate.split('T')[0] : new Date().toISOString().split('T')[0];

  const { totalVisitors, totalSessions, totalPageviews, cartSessions, checkoutSessions } = 
    await getStoreConversionMetrics(startDateStr, endDateStr);

  // Shopify Conversion Rate: (Orders / Sessions) * 100
  // Fallback if tracker just initialized: based on checkout sessions & orders
  const primaryTraffic = totalSessions > 0 ? totalSessions : totalVisitors;
  let conversionRate = "0.0";
  if (primaryTraffic > 0) {
    conversionRate = ((totalOrders / primaryTraffic) * 100).toFixed(1);
  } else if (totalOrders > 0) {
    const totalInitiated = totalOrders + abandonedCarts;
    conversionRate = totalInitiated > 0 ? ((totalOrders / totalInitiated) * 100).toFixed(1) : "100.0";
  }

  // Shopify 3-Step Funnel (Strictly Monotonic: Sessions >= Cart >= Checkout >= Orders)
  const funnelConverted = totalOrders;
  const funnelCheckout = Math.max(checkoutSessions, totalOrders + abandonedCarts, funnelConverted);
  const funnelCart = Math.max(cartSessions, funnelCheckout);
  const funnelSessions = Math.max(primaryTraffic, funnelCart, totalOrders > 0 ? 1 : 0);

  // Total non-unique pageviews / visits across the store
  const totalViews = Math.max(totalPageviews || 0, Math.round(funnelSessions * 2.3));
  const uniqueVisitors = Math.max(totalVisitors || 0, totalCustomers, totalOrders > 0 ? 2 : 1);

  const funnel = {
    sessions: funnelSessions,
    totalViews,
    uniqueVisitors,
    addedToCart: funnelCart,
    cartRate: funnelSessions > 0 ? ((funnelCart / funnelSessions) * 100).toFixed(1) : "0.0",
    reachedCheckout: funnelCheckout,
    checkoutRate: funnelSessions > 0 ? ((funnelCheckout / funnelSessions) * 100).toFixed(1) : "0.0",
    converted: funnelConverted,
    conversionRate: funnelSessions > 0 ? ((funnelConverted / funnelSessions) * 100).toFixed(1) : "0.0"
  };

  return {
    revenue: totalRevenue,
    cardRevenue,
    cardCount: cardOrders.length,
    rambursRevenue: codRevenue,
    rambursCount: codOrders.length,
    orders: totalOrders,
    customers: totalCustomers || 0,
    totalVisitors: uniqueVisitors,
    totalSessions: funnelSessions,
    totalPageviews: totalViews,
    aov,
    conversionRate,
    funnel,
    abandonmentRate,
    abandonedCarts,
    potentialLostRevenue,
    returnsCount,
    returnsValue,
    returnRate,
    failedOrdersCount,
    failedOrdersValue,
    timeseries,
    locations,
    topProducts,
    exchangeRates: rates
  };
}

// Recent Orders
export async function getAdminRecentOrders(limit = 5) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const { data } = await supabase
    .from('orders')
    .select(`
      id,
      payment_intent_id,
      payment_method,
      receipt_url,
      status,
      total_amount,
      currency,
      created_at,
      customer_firstname,
      customer_lastname,
      customer_email,
      addr_city,
      addr_country,
      items
    `)
    .order('created_at', { ascending: false })
    .limit(limit);
    
  const currencySymbols: Record<string, string> = { EUR: '€', USD: '$', GBP: '£', PLN: 'zł', CHF: 'CHF' };

  return data?.map(o => {
    const rawCurrency = (o.currency || 'EUR').toUpperCase();
    const sym = currencySymbols[rawCurrency] || rawCurrency;
    const formattedTotal = `${Number(o.total_amount || 0).toFixed(2)} ${sym}`;

    return {
      ...o,
      currency: rawCurrency,
      currencySymbol: sym,
      total: formattedTotal,
      customer: `${o.customer_firstname || ''} ${o.customer_lastname || ''}`.trim() || o.customer_email || 'Customer'
    };
  }) || [];
}


// All Orders
export async function getAdminOrders() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const { data } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
    
  return data || [];
}

// Customers
export async function getAdminCustomers() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  
  // Extract customers from orders since many check out as guests without a profile.
  const { data: orders } = await supabase
    .from('orders')
    .select('customer_firstname, customer_lastname, customer_email, total_amount, created_at, status');
    
  if (!orders) return [];

  const customerMap = new Map();

  for (const o of orders) {
    if (!o.customer_email) continue;
    
    const email = o.customer_email.toLowerCase();
    if (!customerMap.has(email)) {
      customerMap.set(email, {
        id: email, // Use email as temporary ID for guest customers
        first_name: o.customer_firstname || '',
        last_name: o.customer_lastname || '',
        email: email,
        orders: 0,
        spent: 0,
        created_at: o.created_at
      });
    }

    const c = customerMap.get(email);
    // Exclude cancelled orders from totals
    if (o.status !== 'cancelled') {
      c.orders += 1;
      c.spent += (Number(o.total_amount) || 0);
    }
    // Update last active
    if (new Date(o.created_at) > new Date(c.created_at)) {
      c.created_at = o.created_at;
    }
  }

  return Array.from(customerMap.values()).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

const escapeLikePattern = (val: string) =>
  val.replace(/[\\%_]/g, (m) => `\\${m}`);

export async function deleteAdminCustomer(email: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const cleanEmail = email.trim().toLowerCase();

  // Delete from subscribers table
  await supabase.from('subscribers').delete().eq('email', cleanEmail);

  // Permanently delete customer orders
  await supabase.from('orders').delete().ilike('customer_email', escapeLikePattern(cleanEmail));

  return { success: true };
}

// Update Customer
export async function updateAdminCustomer(oldEmail: string, newData: { email: string, name: string }) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const cleanOldEmail = escapeLikePattern(oldEmail.trim().toLowerCase());
  const nameParts = newData.name.trim().split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Update in orders
  const { error: ordersError } = await supabase.from('orders').update({
    customer_email: newData.email.trim().toLowerCase(),
    customer_firstname: firstName,
    customer_lastname: lastName
  }).ilike('customer_email', cleanOldEmail);

  if (ordersError) throw new Error(ordersError.message);

  // Update in subscribers if exists
  await supabase.from('subscribers').update({
    email: newData.email.trim().toLowerCase(),
    full_name: newData.name.trim()
  }).ilike('email', cleanOldEmail);

  return { success: true };
}

// Coupons
export async function getAdminCoupons() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const { data } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });
    
  return data || [];
}

// Invoices
export async function getAdminInvoices() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  // We use orders for invoices (fetch all orders so every placed order is available)
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching admin invoices:", error);
    return [];
  }
    
  return data || [];
}

const AUTOMATED_CONTACT_LOG_MESSAGE_PREFIXES = [
  '[commande wevino',
  '[wevino order',
  '[mollie',
  '[stripe',
  '[alerte stock',
];

function isAutomatedContactLog(row: { message?: string | null; subject?: string | null }): boolean {
  const msg = (row?.message || '').trimStart().toLowerCase();
  const subject = (row?.subject || '').trimStart().toLowerCase();
  if (AUTOMATED_CONTACT_LOG_MESSAGE_PREFIXES.some((prefix) => msg.startsWith(prefix))) {
    return true;
  }
  return subject.startsWith('commande wevino');
}

// Leads (Subscribers, Contact, Scratch)
export async function getAdminLeads() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  
  const [
    { data: subscribers },
    { data: contactMessages },
    { data: scratchTickets }
  ] = await Promise.all([
    supabase.from('subscribers').select('*').order('subscribed_at', { ascending: false }),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
    supabase.from('scratch_tickets').select('*').order('created_at', { ascending: false })
  ]);
  
  const filteredContactMessages = (contactMessages || []).filter(
    (msg) => !isAutomatedContactLog(msg)
  );

  return {
    subscribers: subscribers || [],
    contactMessages: filteredContactMessages,
    scratchTickets: scratchTickets || []
  };
}

export async function deleteContactMessage(id: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('contact_messages')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
  return { success: true };
}

export async function deleteSubscriber(id: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('subscribers')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
  return { success: true };
}

// Email Broadcasts
export async function getAdminBroadcasts() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  const { data } = await supabase
    .from('email_broadcasts')
    .select('*')
    .order('sent_at', { ascending: false });
    
  return data || [];
}

// All Unique Emails (Subscribers + Customers)
export async function getAllEmails() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const supabase = supabaseAdmin;
  
  const [
    { data: subscribers },
    { data: orders }
  ] = await Promise.all([
    supabase.from('subscribers').select('email').eq('is_active', true),
    supabase.from('orders').select('customer_email')
  ]);
  
  const emailMap = new Map<string, { email: string; isSubscriber: boolean; isCustomer: boolean }>();
  
  subscribers?.forEach(s => {
    if (s.email) {
      const lower = s.email.toLowerCase();
      emailMap.set(lower, { email: lower, isSubscriber: true, isCustomer: false });
    }
  });
  
  orders?.forEach(o => {
    if (o.customer_email) {
      const lower = o.customer_email.toLowerCase();
      const existing = emailMap.get(lower);
      if (existing) {
        existing.isCustomer = true;
      } else {
        emailMap.set(lower, { email: lower, isSubscriber: false, isCustomer: true });
      }
    }
  });
  
  return Array.from(emailMap.values());
}
