import { NextRequest, NextResponse } from "next/server";
import { WEVINO_WINES } from "@/lib/data/wines";
import { COUNTRY_SHIPPING_INFO, SHIPPING_COUNTRIES } from "@/lib/schema";
import { BRAND_NAME, SITE_URL } from "@/lib/site-config";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const langParam = searchParams.get("lang") || searchParams.get("locale") || "fr";
    const lang: "fr" | "nl" | "en" =
      langParam === "nl" || langParam === "en" ? langParam : "fr";
    const requestedCountry = searchParams.get("country")?.toUpperCase();
    const countriesToInclude =
      requestedCountry && (SHIPPING_COUNTRIES as readonly string[]).includes(requestedCountry)
        ? [requestedCountry]
        : [...SHIPPING_COUNTRIES];

    const itemsXml: string[] = [];

    for (const wine of WEVINO_WINES) {
      const vintageLabel = wine.vintage === "NV" ? "NV" : String(wine.vintage);
      const title = `${wine.name} ${vintageLabel} · ${wine.appellation} (${wine.format})`;
      const tasting = wine.tastingNotes[lang] || wine.tastingNotes.fr;
      const pairings = wine.pairings[lang] || wine.pairings.fr;
      const cleanDesc = `${tasting} | ${pairings} | ${wine.grapes}`.replace(/\s+/g, " ").trim();

      const productUrl = `${SITE_URL}/product/${wine.slug}`;
      const imageUrl = `${SITE_URL}/images/wine/red-wine-cutout.png`;
      const formattedPrice = `${wine.priceInclVat.toFixed(2)} EUR`;
      const sku = `WEVINO-${wine.slug.toUpperCase()}`;
      const brand = wine.producer || BRAND_NAME;

      const googleCategory =
        "Food, Beverages & Tobacco > Beverages > Alcoholic Beverages > Wine";
      const productType = `Wine > ${wine.region} > ${wine.appellation}`;

      const shippingXml = countriesToInclude
        .map((cCode) => {
          const info = COUNTRY_SHIPPING_INFO[cCode];
          const shipCost = `${info.rateEur.toFixed(2)} EUR`;
          const shipService = `${info.carrier} Insured Parcel ≤ 20 kg (${info.minDays}-${info.maxDays} days)`;
          return `
        <g:shipping>
          <g:country>${cCode}</g:country>
          <g:service>${escapeXml(shipService)}</g:service>
          <g:price>${shipCost}</g:price>
        </g:shipping>`;
        })
        .join("");

      itemsXml.push(`
    <item>
      <g:id>${escapeXml(sku)}</g:id>
      <g:title><![CDATA[${title}]]></g:title>
      <g:description><![CDATA[${cleanDesc}]]></g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>${wine.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${formattedPrice}</g:price>
      <g:brand><![CDATA[${brand}]]></g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:mpn>${escapeXml(sku)}</g:mpn>
      <g:google_product_category><![CDATA[${googleCategory}]]></g:google_product_category>
      <g:product_type><![CDATA[${productType}]]></g:product_type>
      ${shippingXml}
    </item>`);
    }

    const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>WEVINO Google Merchant Feed</title>
    <link>${SITE_URL}</link>
    <description>Official WeVino Wine Catalog Feed (EUR, 21% VAT incl.) — Liedekerke, Belgium</description>
    ${itemsXml.join("\n")}
  </channel>
</rss>`;

    return new NextResponse(feedXml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=1800",
      },
    });
  } catch (error) {
    console.error("Unhandled error in Google Merchant feed:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
