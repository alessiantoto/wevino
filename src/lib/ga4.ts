import crypto from "node:crypto";

// Ensure GA4 IDs and PEM private keys stay cleanly formatted regardless of env quoting
function normalizePropertyId(raw: string | undefined): string {
  if (!raw) return "";
  const val = raw.includes("=") ? raw.split("=").pop() || raw : raw;
  return val.replace(/\D/g, "");
}

function normalizePrivateKey(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
}

const propertyId = normalizePropertyId(process.env.GA4_PROPERTY_ID);
const clientEmail = process.env.GA4_CLIENT_EMAIL?.replace(/^"|"$/g, "") || "";
const privateKey = normalizePrivateKey(process.env.GA4_PRIVATE_KEY);

const SCOPES = [
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/webmasters.readonly",
].join(" ");

let cachedToken: { accessToken: string; expiresAt: number } | null = null;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/** Obtain a short-lived Google OAuth2 bearer token using Service Account RS256 JWT without loading the 60MB googleapis bundle. */
async function getGoogleAccessToken(): Promise<string | null> {
  if (!clientEmail || !privateKey) return null;

  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > now + 60) {
    return cachedToken.accessToken;
  }

  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: SCOPES,
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(privateKey));
  const assertion = `${signingInput}.${signature}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Google OAuth token exchange failed (${res.status}): ${errBody}`);
  }

  const tokenData = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) return null;

  cachedToken = {
    accessToken: tokenData.access_token,
    expiresAt: now + (tokenData.expires_in ?? 3600),
  };
  return cachedToken.accessToken;
}

interface GA4MetricValue {
  value?: string;
}

interface GA4DimensionValue {
  value?: string;
}

interface GA4Row {
  dimensionValues?: GA4DimensionValue[];
  metricValues?: GA4MetricValue[];
}

interface GA4ReportResponse {
  rows?: GA4Row[];
  totals?: Array<{ metricValues?: GA4MetricValue[] }>;
}

async function runGA4Endpoint<T>(
  endpoint: "runRealtimeReport" | "runReport",
  accessToken: string,
  body: Record<string, unknown>
): Promise<T> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:${endpoint}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GA4 ${endpoint} failed (${res.status}): ${text}`);
  }
  return (await res.json()) as T;
}

export async function getBasicAnalytics() {
  if (!propertyId || !clientEmail || !privateKey) {
    console.warn("⚠️ [GA4 ENGINE] Missing credentials. Returning null.");
    return null;
  }

  try {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) return null;

    const [realtimeData, historicalData, referrerData, countryData] =
      await Promise.all([
        runGA4Endpoint<GA4ReportResponse>("runRealtimeReport", accessToken, {
          metrics: [{ name: "activeUsers" }],
        }),
        runGA4Endpoint<GA4ReportResponse>("runReport", accessToken, {
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          metrics: [
            { name: "activeUsers" },
            { name: "sessions" },
            { name: "screenPageViews" },
            { name: "conversions" },
          ],
          dimensions: [{ name: "date" }],
          metricAggregations: ["TOTAL"],
        }),
        runGA4Endpoint<GA4ReportResponse>("runReport", accessToken, {
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          metrics: [{ name: "sessions" }],
          dimensions: [{ name: "sessionSource" }],
          limit: "10",
        }),
        runGA4Endpoint<GA4ReportResponse>("runReport", accessToken, {
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          metrics: [{ name: "sessions" }],
          dimensions: [{ name: "country" }],
          limit: "5",
        }),
      ]);

    const activeUsers =
      realtimeData.rows?.[0]?.metricValues?.[0]?.value || "0";

    const referrers =
      referrerData.rows?.map((row) => ({
        name: row.dimensionValues?.[0]?.value || "direct",
        count: parseInt(row.metricValues?.[0]?.value || "0", 10),
      })) || [];

    const countries =
      countryData.rows?.map((row) => ({
        name: row.dimensionValues?.[0]?.value || "Unknown",
        count: parseInt(row.metricValues?.[0]?.value || "0", 10),
      })) || [];

    return processGAResponse(historicalData, activeUsers, referrers, countries);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("❌ [GA4 ENGINE] Error fetching real data:", msg);
    return null;
  }
}

function processGAResponse(
  data: GA4ReportResponse,
  activeNow: string,
  referrers: Array<{ name: string; count: number }>,
  countries: Array<{ name: string; count: number }>
) {
  const sortedRows = [...(data.rows || [])].sort((a, b) =>
    (a.dimensionValues?.[0]?.value || "").localeCompare(
      b.dimensionValues?.[0]?.value || ""
    )
  );

  const chartData = sortedRows.map((row) => ({
    date: formatDate(row.dimensionValues?.[0]?.value || ""),
    users: parseInt(row.metricValues?.[0]?.value || "0", 10),
    sessions: parseInt(row.metricValues?.[1]?.value || "0", 10),
  }));

  const totalMetrics = data.totals?.[0]?.metricValues;
  const totals = {
    activeUsers: activeNow,
    totalVisitors: totalMetrics?.[0]?.value || "0",
    sessions: totalMetrics?.[1]?.value || "0",
    pageViews: totalMetrics?.[2]?.value || "0",
    conversions: totalMetrics?.[3]?.value || "0",
  };

  return { chartData, totals, referrers, countries };
}

function formatDate(dateStr: string) {
  const day = dateStr.slice(6, 8);
  const month = dateStr.slice(4, 6);
  return `${day}/${month}`;
}

interface SearchAnalyticsRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

export async function getTopKeywords() {
  if (!clientEmail || !privateKey) return null;
  try {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) return null;

    const sites = [
      "sc-domain:wevino.be",
      "https://wevino.be",
      "https://www.wevino.be",
    ];

    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    const endDate = new Date().toISOString().split("T")[0];

    for (const site of sites) {
      try {
        const res = await fetch(
          `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
            site
          )}/searchAnalytics/query`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              startDate,
              endDate,
              dimensions: ["query"],
              rowLimit: 10,
            }),
          }
        );

        if (!res.ok) continue;
        const json = (await res.json()) as { rows?: SearchAnalyticsRow[] };
        if (json.rows && json.rows.length > 0) {
          return json.rows.map((row) => ({
            query: row.keys?.[0] || "unknown",
            clicks: row.clicks || 0,
            impressions: row.impressions || 0,
            ctr: parseFloat(((row.ctr || 0) * 100).toFixed(1)),
            position: parseFloat((row.position || 0).toFixed(1)),
          }));
        }
      } catch {
        // Silent catch for individual site attempt
      }
    }
    return null;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("⚠️ [GSC ENGINE] Direct query failed:", msg);
    return null;
  }
}
