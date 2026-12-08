import { NextRequest, NextResponse } from "next/server";
import { COUNTRY_SHIPPING_INFO, SHIPPING_COUNTRIES } from "@/lib/schema";
import { getWeVinoWinesServer } from "@/lib/wevino-catalog";
import { getWeVinoPublicConfig } from "@/lib/wevino-settings";
import { getShippingConfig } from "@/app/actions/shipping";
import { isValidCountryCode, type CountryCode } from "@/utils/shipping";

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
    const lang: "fr" | "nl" | "en" | "de" =
      langParam === "nl" || langParam === "en" || langParam === "de" ? langParam : "fr";
    const requestedCountry = searchParams.get("country")?.trim().toUpperCase();
    const countriesToInclude: CountryCode[] =
      requestedCountry && isValidCountryCode(requestedCountry)
        ? [requestedCountry]
        : [...SHIPPING_COUNTRIES];

    const [wines, biz, shippingCfg] = await Promise.all([
      getWeVinoWinesServer(),
      getWeVinoPublicConfig(),
      getShippingConfig(),
    ]);

    const itemsXml: string[] = [];

    for (const wine of wines) {
      const vintageLabel = wine.vintage === "NV" ? "NV" : String(wine.vintage);
      const title = `${wine.name} ${vintageLabel} · ${wine.appellation} (${wine.format})`;
      const tasting = wine.tastingNotes[lang] || wine.tastingNotes.fr;
      const pairings = wine.pairings[lang] || wine.pairings.fr;
      const cleanDesc = `${tasting} | ${pairings} | ${wine.grapes}`.replace(/\s+/g, " ").trim();

      const localePrefix = lang === "fr" ? "" : `/${lang}`;
      const productUrl = `${biz.siteUrl}${localePrefix}/product/${wine.slug}`;
      const rawImagePath = wine.image || "/images/wine/red-wine-cutout.png";
      const normalizedImageUrl = rawImagePath.startsWith("http")
        ? rawImagePath
        : `${biz.siteUrl}${rawImagePath.startsWith("/") ? "" : "/"}${rawImagePath}`;
      const imageUrl = normalizedImageUrl.includes(" ")
        ? encodeURI(normalizedImageUrl)
        : normalizedImageUrl;
      const formattedPrice = `${wine.priceInclVat.toFixed(2)} EUR`;
      const sku = `WEVINO-${wine.slug.toUpperCase()}`;
      const brand = wine.producer || biz.brandName;

      const googleCategory =
        "Food, Beverages & Tobacco > Beverages > Alcoholic Beverages > Wine";
      const productType = `Wine > ${wine.region} > ${wine.appellation}`;

      const shippingXml = countriesToInclude
        .map((cCode) => {
          const info = COUNTRY_SHIPPING_INFO[cCode];
          if (!info) return "";
          const liveRate = shippingCfg.shipping_rates_eur?.[cCode] ?? info.rateEur;
          const shipCost = `${Number(liveRate).toFixed(2)} EUR`;
          const shipService = `${info.carrier} Insured Parcel ≤ 20 kg (${info.minDays}-${info.maxDays} days)`;
          return `
        <g:shipping>
          <g:country>${cCode}</g:country>
          <g:service>${escapeXml(shipService)}</g:service>
          <g:price>${shipCost}</g:price>
        </g:shipping>`;
        })
        .join("");

      const cdataSafe = (v: string) => String(v || "").replace(/\]\]>/g, "]]]]><![CDATA[>");
      itemsXml.push(`
    <item>
      <g:id>${escapeXml(sku)}</g:id>
      <g:title><![CDATA[${cdataSafe(title)}]]></g:title>
      <g:description><![CDATA[${cdataSafe(cleanDesc)}]]></g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>${wine.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${formattedPrice}</g:price>
      <g:brand><![CDATA[${cdataSafe(brand)}]]></g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:mpn>${escapeXml(sku)}</g:mpn>
      <g:google_product_category><![CDATA[${cdataSafe(googleCategory)}]]></g:google_product_category>
      <g:product_type><![CDATA[${cdataSafe(productType)}]]></g:product_type>
      ${shippingXml}
    </item>`);
    }

    const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(biz.brandName)} Google Merchant Feed</title>
    <link>${biz.siteUrl}</link>
    <description>Official ${escapeXml(biz.brandName)} Wine Catalog Feed (EUR, ${biz.vatRatePercent}% VAT incl.) — ${escapeXml(biz.city)}, ${escapeXml(biz.country)}</description>
    ${itemsXml.join("\n")}
  </channel>
</rss>`;

    return new NextResponse(feedXml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Unhandled error in Google Merchant feed:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
