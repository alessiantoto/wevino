import {
  getProductsServer as getProducts,
  getProductBySlugServer as getProductBySlug,
} from "@/app/actions/products";
import { ProductMainContainer } from "@/components/product/ProductMainContainer";
import { ProductRecommendations } from "@/components/product/ProductRecommendations";
import {
  getRelatedJournalArticles,
  getSmartWineRecommendations,
} from "@/lib/data/recommendations";
import { getProductPrice } from "@/utils/pricing";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getShippingConfig } from "@/app/actions/shipping";
import { COUNTRY_OPTIONS, DEFAULT_DPD_RATES_EUR } from "@/utils/shipping";
import { REGION_SLUG_MAP } from "@/lib/data/regions";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase-admin";
import type { WineRegion } from "@/lib/data/wines";

const BASE_URL = "https://www.wevino.be";

export const revalidate = 604800;
export const dynamicParams = true;

type ProductLocale = "fr" | "nl" | "en" | "de";

function normalizeLocale(locale: string): ProductLocale {
  return locale === "nl" || locale === "en" || locale === "de" ? locale : "fr";
}

function getLocalePathPrefix(lang: ProductLocale): string {
  return lang === "fr" ? "" : `/${lang}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = normalizeLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) {
    return {
      title:
        lang === "nl"
          ? "Wijn niet gevonden | WeVino"
          : lang === "en"
            ? "Wine not found | WeVino"
            : lang === "de"
              ? "Wein nicht gefunden | WeVino"
              : "Cuvée introuvable | WeVino",
    };
  }

  const meta = product.metadata || {};
  const name =
    typeof product.name === "object" && product.name !== null
      ? product.name[lang] || product.name.fr || product.name.ro || ""
      : product.name;
  const region = meta.region || product.category || "";
  const appellation = meta.appellation || "";
  const vintage = meta.vintage ? String(meta.vintage) : "";
  const grapes = meta.grapes || "";
  const deFallbackNote = `${name}${appellation ? ` (${appellation})` : ""
    }${grapes ? ` · Rebsorten: ${grapes}` : ""}${meta.drinking_window ? ` · Trinkreife: ${meta.drinking_window}` : ""
    }.`;
  const tastingNotes =
    meta.tasting_notes?.[lang] ||
    (lang === "de"
      ? (typeof product.description === "object" && product.description !== null
        ? product.description.de
        : undefined) || deFallbackNote
      : meta.tasting_notes?.fr ||
      (typeof product.description === "object" && product.description !== null
        ? product.description[lang] ||
        product.description.fr ||
        product.description.ro ||
        ""
        : product.description) ||
      "");

  const titleSuffix =
    lang === "nl"
      ? "WeVino · Kelder Liedekerke"
      : lang === "en"
        ? "WeVino · Cellar Liedekerke"
        : lang === "de"
          ? "WeVino · Weinkeller Liedekerke"
          : "WeVino";

  const grapesLine = grapes
    ? lang === "nl"
      ? `Druiven: ${grapes}.`
      : lang === "en"
        ? `Varietals: ${grapes}.`
        : lang === "de"
          ? `Rebsorten: ${grapes}.`
          : `Cépages : ${grapes}.`
    : "";

  const logisticsLine =
    lang === "nl"
      ? "Prijzen excl. & incl. 21% btw, DPD 48u levering in België en Europa of gratis afhaling te Liedekerke."
      : lang === "en"
        ? "Prices excl. & incl. 21% VAT, 48h DPD delivery across Belgium and Europe or free pickup in Liedekerke."
        : lang === "de"
          ? "Preise exkl. & inkl. 21 % MwSt., DPD 48h Versand in Belgien und Europa oder kostenlose Abholung in Liedekerke."
          : "Prix HTVA & TVAC 21%, livraison DPD 48h en Belgique et Europe ou retrait gratuit à Liedekerke.";

  const title = `${name}${appellation ? ` · ${appellation}` : ""} | ${titleSuffix}`;
  const description = [
    `${name} (${region}${appellation && appellation !== region ? `, ${appellation}` : ""}${vintage ? `, ${vintage}` : ""})`,
    grapesLine,
    tastingNotes,
    logisticsLine,
  ]
    .filter(Boolean)
    .join(" ");

  const frUrl = `${BASE_URL}/product/${slug}`;
  const nlUrl = `${BASE_URL}/nl/product/${slug}`;
  const enUrl = `${BASE_URL}/en/product/${slug}`;
  const deUrl = `${BASE_URL}/de/product/${slug}`;
  const canonicalUrl =
    lang === "nl"
      ? nlUrl
      : lang === "en"
        ? enUrl
        : lang === "de"
          ? deUrl
          : frUrl;
  const ogLocale =
    lang === "nl"
      ? "nl_BE"
      : lang === "en"
        ? "en_GB"
        : lang === "de"
          ? "de_DE"
          : "fr_BE";

  const productImageRaw =
    product.image ||
    (product as any).main_image ||
    "/images/wine/hero-cellar.jpg";
  const rawProductUrl = productImageRaw.startsWith("http")
    ? productImageRaw
    : `${BASE_URL}${productImageRaw.startsWith("/") ? "" : "/"}${productImageRaw}`;
  const productImageUrl = rawProductUrl.includes(" ")
    ? encodeURI(rawProductUrl)
    : rawProductUrl;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "fr-BE": frUrl,
        "nl-BE": nlUrl,
        en: enUrl,
        "de-DE": deUrl,
        "x-default": frUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "WeVino",
      type: "website",
      locale: ogLocale,
      images: [
        {
          url: productImageUrl,
          alt: `${name}${appellation ? ` · ${appellation}` : ""}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [productImageUrl],
    },
  };
}

export async function generateStaticParams() {
  // Pre-build only the top 16 active wines in the default locale (fr) to keep
  // Vercel Deployment Storage lean; all other wines/locales generate on-demand via ISR (24h cache).
  const products = await getProducts();
  const topWines = products.slice(0, 16);
  return topWines.map((product) => ({
    locale: "fr",
    slug: product.slug,
  }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = normalizeLocale(locale);
  const prefix = getLocalePathPrefix(lang);

  const [product, allProducts, shippingCfg] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getShippingConfig(),
  ]);

  if (!product) notFound();

  let approvedReviews: Array<{
    customer_name: string;
    rating: number;
    comment: string;
    created_at: string;
  }> = [];

  if (isSupabaseAdminConfigured && product.id) {
    try {
      const { data: reviewRows } = await supabaseAdmin
        .from("reviews")
        .select("customer_name, rating, comment, created_at")
        .eq("product_id", product.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(20);
      if (Array.isArray(reviewRows)) {
        approvedReviews = reviewRows.filter(
          (r) =>
            r &&
            typeof r.rating === "number" &&
            r.rating >= 1 &&
            r.rating <= 5
        );
      }
    } catch {
      approvedReviews = [];
    }
  }

  const meta = product.metadata || {};
  const name =
    typeof product.name === "object" && product.name !== null
      ? product.name[lang] || product.name.fr || product.name.nl || product.name.en || product.name.de || ""
      : String(product.name);
  const region = String(meta.region || product.category || "");
  const producer = String(meta.producer || product.brand || "WeVino");
  const appellation = String(meta.appellation || region);
  const deFallbackNote = `${name}${appellation ? ` (${appellation})` : ""
    }${meta.grapes ? ` · Rebsorten: ${String(meta.grapes)}` : ""}${meta.drinking_window ? ` · Trinkreife: ${String(meta.drinking_window)}` : ""
    }.`;
  const tastingNotes = String(
    meta.tasting_notes?.[lang] ||
    (lang === "de"
      ? (typeof product.description === "object" && product.description !== null
        ? product.description.de
        : undefined) || deFallbackNote
      : meta.tasting_notes?.fr ||
      (typeof product.description === "object" && product.description !== null
        ? product.description[lang] ||
        product.description.fr ||
        product.description.nl ||
        product.description.en ||
        ""
        : product.description) ||
      "")
  );
  const priceInclVat = getProductPrice(product.price, "EUR");
  const canonicalUrl = `${BASE_URL}${prefix}/product/${slug}`;

  const vintageLabel =
    lang === "nl"
      ? "Jaargang"
      : lang === "en"
        ? "Vintage"
        : lang === "de"
          ? "Jahrgang"
          : "Millésime";
  const grapesLabel =
    lang === "nl"
      ? "Druiven"
      : lang === "en"
        ? "Varietals"
        : lang === "de"
          ? "Rebsorten"
          : "Cépages";
  const formatLabel = lang === "nl" ? "Formaat" : "Format";
  const pickupShippingLabel =
    lang === "nl"
      ? "Gratis afhaling te Liedekerke"
      : lang === "en"
        ? "Free pickup in Liedekerke"
        : lang === "de"
          ? "Kostenlose Abholung in Liedekerke"
          : "Retrait gratuit à Liedekerke";
  const cellarBreadcrumbLabel =
    lang === "nl"
      ? "Kelder"
      : lang === "en"
        ? "Cellar"
        : lang === "de"
          ? "Weinkeller"
          : "Cave";

  const productImageRaw =
    product.image ||
    (product as any).main_image ||
    "/images/wine/hero-cellar.jpg";
  const productImageUrl = productImageRaw.startsWith("http")
    ? productImageRaw
    : `${BASE_URL}${productImageRaw.startsWith("/") ? "" : "/"}${productImageRaw}`;

  const rates: Record<string, number> = {
    ...DEFAULT_DPD_RATES_EUR,
    ...(shippingCfg?.shipping_rates_eur || {}),
  };

  const shippingGroups = new Map<
    string,
    { rate: number; minDays: number; maxDays: number; codes: string[] }
  >();
  for (const opt of COUNTRY_OPTIONS) {
    const rate = Number(rates[opt.code] ?? opt.rate);
    const key = `${rate.toFixed(2)}|${opt.minDays}|${opt.maxDays}`;
    const existing = shippingGroups.get(key);
    if (existing) {
      existing.codes.push(opt.code);
    } else {
      shippingGroups.set(key, {
        rate,
        minDays: opt.minDays,
        maxDays: opt.maxDays,
        codes: [opt.code],
      });
    }
  }

  const dpdShippingDetails = Array.from(shippingGroups.values()).map(
    ({ rate, minDays, maxDays, codes }) => ({
      "@type": "OfferShippingDetails",
      shippingRate: {
        "@type": "MonetaryAmount",
        value: rate.toFixed(2),
        currency: "EUR",
      },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: codes.length === 1 ? codes[0] : codes,
      },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: {
          "@type": "QuantitativeValue",
          minValue: 0,
          maxValue: 2,
          unitCode: "DAY",
        },
        transitTime: {
          "@type": "QuantitativeValue",
          minValue: minDays,
          maxValue: maxDays,
          unitCode: "DAY",
        },
      },
    })
  );

  const regionSlug = REGION_SLUG_MAP[region as WineRegion];
  const regionUrl = regionSlug
    ? `${BASE_URL}${prefix}/vins/${regionSlug}`
    : `${BASE_URL}${prefix}/shop?region=${encodeURIComponent(region)}`;

  const rawEan = typeof meta.e_label?.ean === "string" ? meta.e_label.ean.trim() : "";
  const validGtin = /^\d{8,14}$/.test(rawEan) ? rawEan : undefined;
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    mainEntityOfPage: canonicalUrl,
    name,
    description: tastingNotes,
    image: [productImageUrl],
    sku: product.slug,
    ...(validGtin ? { gtin: validGtin, ...(validGtin.length === 13 ? { gtin13: validGtin } : {}) } : {}),
    category: region,
    brand: {
      "@type": "Brand",
      name: producer,
    },
    manufacturer: {
      "@type": "Organization",
      name: producer,
    },
    additionalProperty: [
      ...(meta.vintage
        ? [{ "@type": "PropertyValue", name: vintageLabel, value: String(meta.vintage) }]
        : []),
      ...(appellation
        ? [{ "@type": "PropertyValue", name: "Appellation", value: appellation }]
        : []),
      ...(meta.grapes
        ? [{ "@type": "PropertyValue", name: grapesLabel, value: String(meta.grapes) }]
        : []),
      ...(meta.format
        ? [{ "@type": "PropertyValue", name: formatLabel, value: String(meta.format) }]
        : []),
    ],
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "EUR",
      price: priceInclVat.toFixed(2),
      priceValidUntil,
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        name: "WeVino",
        url: BASE_URL,
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: COUNTRY_OPTIONS.map((opt) => opt.code),
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
      },
      shippingDetails: [
        ...dpdShippingDetails,
        {
          "@type": "OfferShippingDetails",
          shippingLabel: pickupShippingLabel,
          shippingRate: {
            "@type": "MonetaryAmount",
            value: "0.00",
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "BE",
          },
        },
      ],
    },
  };

  if (approvedReviews.length > 0) {
    const avg =
      approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length;
    productJsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg.toFixed(1),
      reviewCount: String(approvedReviews.length),
      bestRating: "5",
      worstRating: "1",
    };
    productJsonLd.review = approvedReviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: r.customer_name || "Client WeVino",
      },
      datePublished: r.created_at?.slice(0, 10),
      reviewBody: r.comment,
      reviewRating: {
        "@type": "Rating",
        ratingValue: String(r.rating),
        bestRating: "5",
        worstRating: "1",
      },
    }));
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "WeVino",
        item: lang === "fr" ? BASE_URL : `${BASE_URL}${prefix}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: cellarBreadcrumbLabel,
        item: `${BASE_URL}${prefix}/shop`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: region,
        item: regionUrl,
      },
      {
        "@type": "ListItem",
        position: 4,
        name,
        item: canonicalUrl,
      },
    ],
  };

  const smartRecommendations = getSmartWineRecommendations(product, allProducts, 8);
  const relatedArticles = getRelatedJournalArticles(product, 2).map(
    ({ content: _content, ...summary }) => summary
  );

  return (
    <div className="bg-[#FAF6F0] min-h-screen selection:bg-[#5E1724] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <ProductMainContainer product={product} />

      <ProductRecommendations
        recommendations={smartRecommendations}
        articles={relatedArticles}
        region={region}
      />
    </div>
  );
}
