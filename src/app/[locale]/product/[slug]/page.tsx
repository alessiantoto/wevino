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
import { routing } from "@/i18n/routing";

const BASE_URL = "https://www.wevino.be";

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
  const deFallbackNote = `${name}${
    appellation ? ` (${appellation})` : ""
  }${grapes ? ` · Rebsorten: ${grapes}` : ""}${
    meta.drinking_window ? ` · Trinkreife: ${meta.drinking_window}` : ""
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

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "fr-BE": frUrl,
        "nl-BE": nlUrl,
        en: enUrl,
        de: deUrl,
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
          url: "/images/wine/hero-cellar.jpg",
          width: 1200,
          height: 630,
          alt: `${name}${appellation ? ` · ${appellation}` : ""}`,
        },
      ],
    },
  };
}

export async function generateStaticParams() {
  const products = await getProducts();
  const params = [];
  for (const locale of routing.locales) {
    for (const product of products) {
      params.push({ locale, slug: product.slug });
    }
  }
  return params;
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

  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
  ]);

  if (!product) notFound();

  const meta = product.metadata || {};
  const name =
    typeof product.name === "object" && product.name !== null
      ? product.name[lang] || product.name.fr || product.name.ro || ""
      : String(product.name);
  const region = String(meta.region || product.category || "");
  const producer = String(meta.producer || product.brand || "WeVino");
  const appellation = String(meta.appellation || region);
  const deFallbackNote = `${name}${
    appellation ? ` (${appellation})` : ""
  }${meta.grapes ? ` · Rebsorten: ${String(meta.grapes)}` : ""}${
    meta.drinking_window ? ` · Trinkreife: ${String(meta.drinking_window)}` : ""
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
              product.description.ro ||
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

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: tastingNotes,
    image: `${BASE_URL}/images/wine/hero-cellar.jpg`,
    sku: product.slug,
    category: region,
    inLanguage:
      lang === "nl"
        ? "nl-BE"
        : lang === "en"
        ? "en"
        : lang === "de"
        ? "de"
        : "fr-BE",
    brand: {
      "@type": "Brand",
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
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "WeVino",
        url: BASE_URL,
      },
      shippingDetails: [
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: "12.00",
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "BE",
          },
        },
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: "18.00",
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: ["NL", "LU", "DE"],
          },
        },
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: "25.00",
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "FR",
          },
        },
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

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "WeVino",
        item: `${BASE_URL}${prefix || "/"}`,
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
        item: `${BASE_URL}${prefix}/shop?region=${encodeURIComponent(region)}`,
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
  const relatedArticles = getRelatedJournalArticles(product, 2);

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

      <ProductMainContainer product={product} allProducts={allProducts} />

      <ProductRecommendations
        recommendations={smartRecommendations}
        articles={relatedArticles}
        region={region}
      />
    </div>
  );
}
