"use server";

import { getBasicAnalytics, getTopKeywords } from "@/lib/ga4";
import { isAdminAuthorized } from "./admin-auth";
import { fetchAdminBusinessStats } from "./admin-stats";
import { getStoreConversionMetrics, COUNTRY_NAMES, CountryTrafficStat } from "@/lib/analytics";
import { supabaseAdmin } from "@/lib/supabase-admin";

/**
 * ELITE ADMIN ANALYTICS ACTION
 * Fetches real GA4 data (if available) and Supabase business stats.
 */
export async function fetchAdminAnalytics() {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    throw new Error("Acces neautorizat. Te rugăm să te loghezi în Admin Console.");
  }

  let analyticsData = null;
  let analyticsLive = false;
  let keywords = null;

  try {
    analyticsData = await getBasicAnalytics();
    analyticsLive = analyticsData !== null;
    if (analyticsLive) {
      keywords = await getTopKeywords();
    }
  } catch (error) {
    console.warn("⚠️ [GA4] Analytics service unavailable. Falling back to business data only.");
    analyticsLive = false;
  }

  try {
    const businessStats = await fetchAdminBusinessStats();
    
    const hasRealConfig = !!(
      process.env.GA4_PROPERTY_ID && 
      process.env.GA4_CLIENT_EMAIL && 
      process.env.GA4_PRIVATE_KEY
    );

    return {
      success: true,
      data: analyticsData ? {
        ...analyticsData,
        keywords
      } : null,
      business: businessStats?.business || null,
      analyticsLive,
      isReal: hasRealConfig,
      timestamp: new Date().toISOString()
    };
  } catch (error: any) {
    console.error("❌ [ADMIN ANALYTICS ACTION] Critical Business Data Error:", error.message);
    return {
      success: false,
      error: "Nu s-au putut prelua datele de business din Supabase.",
      isReal: false
    };
  }
}

export async function fetchCustomStoreMetrics(days: number = 30) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);

  const endDateStr = endDate.toISOString().split('T')[0];
  const startDateStr = startDate.toISOString().split('T')[0];

  return await getStoreConversionMetrics(startDateStr, endDateStr);
}

export interface StoreAnalyticsDashboardData {
  timeframeDays: number;
  startDate: string;
  endDate: string;
  uniqueVisitors: number;
  returningVisitors: number;
  totalSessions: number;
  totalPageviews: number;
  pagesPerSession: number;
  cartSessions: number;
  checkoutSessions: number;
  completedOrders: number;
  cartConversionRate: number;
  checkoutConversionRate: number;
  orderConversionRate: number;
  returningPercentage: number;
  countries: CountryTrafficStat[];
  devices: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  sources: {
    direct: number;
    google: number;
    social: number;
    email: number;
    other: number;
  };
  supabaseOrdersCount: number;
  supabaseTotalRevenueRon: number;
  isRealtimeActive: boolean;
  vercelDashboardUrl: string;
  lastUpdated: string;
}

/**
 * COMPREHENSIVE STORE ANALYTICS ACTION FOR /admin/statistici
 * Combines Redis real-time visitor tracking, geo-headers, and Supabase order conversions.
 */
export async function fetchStoreAnalyticsDashboard(days: number = 30): Promise<StoreAnalyticsDashboardData> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error('Acces neautorizat în Panoul de Statistici.');
  }

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);

  const endDateStr = endDate.toISOString().split('T')[0];
  const startDateStr = startDate.toISOString().split('T')[0];

  // 1. Fetch live metrics from Supabase (formerly Redis)
  const metrics = await getStoreConversionMetrics(startDateStr, endDateStr);

  // 2. Fetch real orders from Supabase in the specified timeframe
  const startIso = `${startDateStr}T00:00:00.000Z`;
  const { data: dbOrders, error: ordersErr } = await supabaseAdmin
    .from('orders')
    .select('id, total_amount, currency, status, addr_country, created_at')
    .gte('created_at', startIso)
    .neq('status', 'cancelled');

  const validOrders = dbOrders || [];
  const successfulOrders = validOrders.filter(o => !['failed', 'refunded', 'returned'].includes(o.status));
  const completedOrdersCount = successfulOrders.length;
  const totalRevenueRon = successfulOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

  // 3. Funnel Calculations & Merging
  const uniqueVisitors = metrics.totalVisitors;
  const returningVisitors = metrics.returningVisitors;
  const totalSessions = metrics.totalSessions;
  const totalPageviews = metrics.totalPageviews;
  const cartSessions = metrics.cartSessions;
  const checkoutSessions = metrics.checkoutSessions;

  const cartConversionRate = uniqueVisitors > 0 ? Number(((cartSessions / uniqueVisitors) * 100).toFixed(1)) : 0;
  const checkoutConversionRate = uniqueVisitors > 0 ? Number(((checkoutSessions / uniqueVisitors) * 100).toFixed(1)) : 0;
  const orderConversionRate = uniqueVisitors > 0 ? Number(((completedOrdersCount / uniqueVisitors) * 100).toFixed(1)) : 0;
  const returningPercentage = (uniqueVisitors + returningVisitors) > 0 
    ? Number(((returningVisitors / (uniqueVisitors + returningVisitors)) * 100).toFixed(1)) 
    : 0;

  return {
    timeframeDays: days,
    startDate: startDateStr,
    endDate: endDateStr,
    uniqueVisitors,
    returningVisitors,
    totalSessions,
    totalPageviews,
    pagesPerSession: totalSessions > 0 ? Number((totalPageviews / totalSessions).toFixed(1)) : 1.0,
    cartSessions,
    checkoutSessions,
    completedOrders: completedOrdersCount,
    cartConversionRate,
    checkoutConversionRate,
    orderConversionRate,
    returningPercentage,
    countries: metrics.countries,
    devices: metrics.devices,
    sources: metrics.sources,
    supabaseOrdersCount: completedOrdersCount,
    supabaseTotalRevenueRon: totalRevenueRon,
    isRealtimeActive: true,
    vercelDashboardUrl: 'https://vercel.com/alesss-projects-c97b25bc/primeratop/analytics',
    lastUpdated: new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}
