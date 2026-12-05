import { supabaseAdmin } from './supabase-admin';

export type AnalyticsEventType = 'pageview' | 'cart' | 'checkout';

export interface StoreEventMetadata {
  country?: string;
  device?: string;
  source?: string;
  isReturning?: boolean;
}

export interface CountryTrafficStat {
  code: string;
  name: string;
  flag: string;
  visitors: number;
  percentage: number;
}

export const COUNTRY_NAMES: Record<string, { name: string; flag: string }> = {
  RO: { name: 'România', flag: '🇷🇴' },
  MD: { name: 'Republica Moldova', flag: '🇲🇩' },
  IT: { name: 'Italia', flag: '🇮🇹' },
  DE: { name: 'Germania', flag: '🇩🇪' },
  ES: { name: 'Spania', flag: '🇪🇸' },
  FR: { name: 'Franța', flag: '🇫🇷' },
  GB: { name: 'Marea Britanie', flag: '🇬🇧' },
  UK: { name: 'Marea Britanie', flag: '🇬🇧' },
  US: { name: 'Statele Unite', flag: '🇺🇸' },
  AT: { name: 'Austria', flag: '🇦🇹' },
  BE: { name: 'Belgia', flag: '🇧🇪' },
  NL: { name: 'Olanda', flag: '🇳🇱' },
  GR: { name: 'Grecia', flag: '🇬🇷' },
  IE: { name: 'Irlanda', flag: '🇮🇪' },
  CH: { name: 'Elveția', flag: '🇨🇭' },
  HU: { name: 'Ungaria', flag: '🇭🇺' },
  BG: { name: 'Bulgaria', flag: '🇧🇬' },
  PL: { name: 'Polonia', flag: '🇵🇱' },
  CZ: { name: 'Cehia', flag: '🇨🇿' },
  SE: { name: 'Suedia', flag: '🇸🇪' },
  NO: { name: 'Norvegia', flag: '🇳🇴' },
  DK: { name: 'Danemarca', flag: '🇩🇰' },
  PT: { name: 'Portugalia', flag: '🇵🇹' },
  CY: { name: 'Cipru', flag: '🇨🇾' },
};

export async function recordStoreEvent(
  type: AnalyticsEventType,
  visitorId: string,
  sessionId: string,
  metadata?: StoreEventMetadata,
  dateStr?: string // Keep signature for compatibility
) {
  try {
    await supabaseAdmin.from('analytics_events').insert([{
      visitor_id: visitorId,
      session_id: sessionId,
      event_type: type,
      country: metadata?.country || 'RO',
      device: metadata?.device || 'desktop',
      source: metadata?.source || 'direct',
      is_returning: metadata?.isReturning || false,
    }]);
  } catch (error) {
    console.error('⚠️ [Analytics Tracker] Failed to record event in Supabase:', error);
  }
}

/**
 * Returns store analytics for a date range [start, end] (inclusive, YYYY-MM-DD)
 */
export async function getStoreConversionMetrics(start: string, end: string) {
  try {
    // start and end are date strings like '2023-10-01'
    const startIso = `${start}T00:00:00.000Z`;
    // We add 1 day to end to include the entire day
    const endDate = new Date(end);
    endDate.setDate(endDate.getDate() + 1);
    const endIso = endDate.toISOString();

    const { data: events, error } = await supabaseAdmin
      .from('analytics_events')
      .select('*')
      .gte('created_at', startIso)
      .lt('created_at', endIso);

    if (error || !events) {
      throw new Error(error?.message || 'No data');
    }

    const uniqueVisitorsSet = new Set<string>();
    const uniqueSessionsSet = new Set<string>();
    const cartSessionsSet = new Set<string>();
    const checkoutSessionsSet = new Set<string>();
    let totalPageviews = 0;
    
    // To calculate returning precisely based on the events that have is_returning=true
    const returningVisitorsSet = new Set<string>();
    
    const countryCounts: Record<string, number> = {};
    const deviceCounts = { mobile: 0, desktop: 0, tablet: 0 };
    const sourceCounts = { direct: 0, google: 0, social: 0, email: 0, other: 0 };

    // Process all events
    events.forEach(evt => {
      uniqueVisitorsSet.add(evt.visitor_id);
      uniqueSessionsSet.add(evt.session_id);
      
      if (evt.event_type === 'pageview') {
        totalPageviews++;
      } else if (evt.event_type === 'cart') {
        cartSessionsSet.add(evt.session_id);
      } else if (evt.event_type === 'checkout') {
        checkoutSessionsSet.add(evt.session_id);
      }

      if (evt.is_returning) {
        returningVisitorsSet.add(evt.visitor_id);
      }
    });

    // To prevent double counting devices/countries per pageview, we can map them by visitor or just take the raw count
    // For simplicity, we count unique visitors per country/device based on their first event
    const visitorProcessed = new Set<string>();
    events.forEach(evt => {
      if (!visitorProcessed.has(evt.visitor_id)) {
        visitorProcessed.add(evt.visitor_id);
        
        // Country
        const c = evt.country || 'RO';
        countryCounts[c] = (countryCounts[c] || 0) + 1;
        
        // Device
        const d = (evt.device || 'desktop') as 'mobile'|'desktop'|'tablet';
        if (deviceCounts[d] !== undefined) deviceCounts[d]++;
        else deviceCounts['desktop']++;

        // Source
        const s = (evt.source || 'direct') as 'direct'|'google'|'social'|'email'|'other';
        if (sourceCounts[s] !== undefined) sourceCounts[s]++;
        else sourceCounts['direct']++;
      }
    });

    const totalVisitors = uniqueVisitorsSet.size;
    const returningVisitors = returningVisitorsSet.size;
    const totalSessions = uniqueSessionsSet.size;
    const cartSessions = cartSessionsSet.size;
    const checkoutSessions = checkoutSessionsSet.size;

    const totalCountryVisits = Object.values(countryCounts).reduce((a, b) => a + b, 0);
    const countries: CountryTrafficStat[] = Object.entries(countryCounts)
      .map(([code, visitors]) => {
        const info = COUNTRY_NAMES[code] || { name: code, flag: '🌍' };
        return {
          code,
          name: info.name,
          flag: info.flag,
          visitors,
          percentage: totalCountryVisits > 0 ? Math.round((visitors / totalCountryVisits) * 100) : 0,
        };
      })
      .sort((a, b) => b.visitors - a.visitors);

    return {
      totalVisitors,
      returningVisitors,
      totalSessions,
      totalPageviews,
      cartSessions,
      checkoutSessions,
      countries,
      devices: deviceCounts,
      sources: sourceCounts,
    };
  } catch (error) {
    console.error('⚠️ [Analytics Tracker] Error fetching conversion metrics:', error);
    return {
      totalVisitors: 0,
      returningVisitors: 0,
      totalSessions: 0,
      totalPageviews: 0,
      cartSessions: 0,
      checkoutSessions: 0,
      countries: [] as CountryTrafficStat[],
      devices: { mobile: 0, desktop: 0, tablet: 0 },
      sources: { direct: 0, google: 0, social: 0, email: 0, other: 0 },
    };
  }
}
