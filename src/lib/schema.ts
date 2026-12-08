import {
  BRAND_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  FOUNDED_YEAR,
  FOUNDER_NAME,
  INSTAGRAM_URL,
  SITE_ADDRESS,
  SITE_URL,
} from "@/lib/site-config";
import { COUNTRY_OPTIONS, type CountryCode } from "@/utils/shipping";

/**
 * JSON-LD Schema.org structured data generators for WeVino
 */

export const SHIPPING_COUNTRIES: readonly CountryCode[] = COUNTRY_OPTIONS.map((c) => c.code);

export const COUNTRY_SHIPPING_INFO: Record<
  string,
  { rateEur: number; minDays: number; maxDays: number; currency: "EUR"; carrier: string }
> = Object.fromEntries(
  COUNTRY_OPTIONS.map((opt) => [
    opt.code,
    {
      rateEur: opt.rate,
      minDays: opt.minDays,
      maxDays: opt.maxDays,
      currency: "EUR" as const,
      carrier: "DPD",
    },
  ])
);

export function generateWineStoreSchema(locale: string = "fr") {
  const descriptions: Record<string, string> = {
    fr: "Caviste digital en Belgique depuis 2007 à Liedekerke. Bordeaux Classés, Meursault 1er Cru, Chablis, Barolo, Brunello et cuvées rares à prix directs HTVA/TVAC. Retrait gratuit à Liedekerke ou livraison DPD dans 22 pays de l'UE.",
    nl: "Digitale wijnkelder in Liedekerke sinds 2007. Bordeaux Grands Crus, Meursault 1er Cru, Chablis, Barolo, Brunello en zeldzame cuvées aan directe prijzen (incl./excl. btw). Gratis afhaling in Liedekerke of DPD-levering in 22 EU-landen.",
    en: "Digital wine cellar in Liedekerke, Belgium since 2007. Bordeaux Classés, Meursault 1er Cru, Chablis, Barolo, Brunello and rare vintages at direct prices (excl./incl. 21% VAT). Free pickup in Liedekerke or DPD delivery across 22 EU countries.",
    de: "Digitaler Weinhändler in Liedekerke, Belgien seit 2007. Klassifizierte Bordeaux, Meursault 1er Cru, Chablis, Barolo, Brunello und seltene Cuvées zu Direktpreisen (Exkl./Inkl. 21% MwSt.). Kostenlose Abholung in Liedekerke oder DPD-Versand in 22 EU-Länder.",
  };

  return {
    "@context": "https://schema.org",
    "@type": ["WineStore", "LiquorStore", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    alternateName: "WeVino",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/wevino-logo.jpg`,
    },
    image: `${SITE_URL}/images/wine/hero-cellar.jpg`,
    description: descriptions[locale] || descriptions.fr,
    foundingDate: FOUNDED_YEAR,
    founder: {
      "@type": "Person",
      name: FOUNDER_NAME,
    },
    telephone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
    currenciesAccepted: "EUR",
    priceRange: "€€–€€€",
    paymentAccepted: [
      "Bancontact",
      "Visa",
      "Mastercard",
      "Apple Pay",
      "Google Pay",
      "SEPA Bank Transfer",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${BRAND_NAME} Catalogue`,
      url: `${SITE_URL}/shop`,
    },
    address: {
      "@type": "PostalAddress",
      ...(SITE_ADDRESS.street ? { streetAddress: SITE_ADDRESS.street } : {}),
      addressLocality: SITE_ADDRESS.city,
      addressCountry: SITE_ADDRESS.countryCode,
    },
    areaServed: SHIPPING_COUNTRIES.map((code) => ({
      "@type": "Country",
      name: code,
    })),
    sameAs: [INSTAGRAM_URL],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "Customer Service",
        telephone: CONTACT_PHONE,
        email: CONTACT_EMAIL,
        availableLanguage: ["French", "Dutch", "English", "German"],
        areaServed: [...SHIPPING_COUNTRIES],
        url: `${SITE_URL}/contact`,
      },
    ],
  };
}

export function generateOrganizationSchema(locale: string = "fr") {
  return generateWineStoreSchema(locale);
}

export function generateWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND_NAME,
    alternateName: "WeVino · Grands Crus & Vins Exclusifs",
    url: SITE_URL,
    inLanguage: ["fr", "nl", "en", "de"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildOfferShippingDetails() {
  const dpdDetails = SHIPPING_COUNTRIES.map((countryCode) => {
    const info = COUNTRY_SHIPPING_INFO[countryCode];
    return {
      "@type": "OfferShippingDetails",
      shippingLabel: `DPD Parcel (≤ 20 kg) — ${countryCode}`,
      shippingRate: {
        "@type": "MonetaryAmount",
        value: info.rateEur.toFixed(2),
        currency: "EUR",
      },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: countryCode,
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
          minValue: info.minDays,
          maxValue: info.maxDays,
          unitCode: "DAY",
        },
      },
    };
  });

  const pickupDetail = {
    "@type": "OfferShippingDetails",
    shippingLabel: `Free pickup in ${SITE_ADDRESS.postalCode} ${SITE_ADDRESS.city}`,
    shippingRate: {
      "@type": "MonetaryAmount",
      value: "0.00",
      currency: "EUR",
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "BE",
    },
  };

  return [...dpdDetails, pickupDetail];
}

export function generateProductSchema(
  product: any,
  _currency: string = "EUR",
  locale: string = "fr",
  stats?: { average: number; count: number }
) {
  const name =
    typeof product.name === "object"
      ? product.name[locale] || product.name.fr || product.name.nl || product.name.en || product.name.de
      : product.name;

  const description =
    typeof product.description === "object"
      ? product.description[locale] || product.description.fr || product.description.nl || product.description.en || product.description.de
      : product.description || "";

  const price =
    product.metadata?.price_incl_vat !== undefined
      ? Number(product.metadata.price_incl_vat)
      : typeof product.price === "object" && product.price !== null
        ? Number(product.price.EUR) || 0
        : Number(product.price) || 0;

  const rawImages = [
    product.main_image || product.image || product.images?.[0],
    ...(Array.isArray(product.images) ? product.images : []),
  ]
    .filter(Boolean)
    .map((img: string) => (img.startsWith("http") ? img : `${SITE_URL}${img}`));

  const productUrl = `${SITE_URL}/product/${product.slug}`;
  const producer = product.brand || product.metadata?.producer || BRAND_NAME;

  const additionalProperty: Array<{ "@type": string; name: string; value: string }> = [];
  if (product.metadata?.vintage !== undefined) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Vintage",
      value: String(product.metadata.vintage),
    });
  }
  if (product.metadata?.region) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Region",
      value: String(product.metadata.region),
    });
  }
  if (product.metadata?.appellation) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Appellation",
      value: String(product.metadata.appellation),
    });
  }
  if (product.metadata?.grapes) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Grape Variety",
      value: String(product.metadata.grapes),
    });
  }
  if (product.metadata?.format) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Bottle Format",
      value: String(product.metadata.format),
    });
  }

  const schema: Record<string, any> = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name,
    description,
    image: Array.from(new Set(rawImages)),
    brand: {
      "@type": "Brand",
      name: producer,
    },
    manufacturer: {
      "@type": "Organization",
      name: producer,
    },
    sku: product.sku || `WEVINO-${product.slug?.toUpperCase() || "WINE"}`,
    url: productUrl,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "EUR",
      price: price.toFixed(2),
      availability:
        (product.stock_quantity ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: BRAND_NAME,
        url: SITE_URL,
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: [...SHIPPING_COUNTRIES],
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
      },
      shippingDetails: buildOfferShippingDetails(),
    },
  };

  if (product.gtin) {
    schema.gtin13 = product.gtin;
    schema.gtin = product.gtin;
  }

  if (stats && stats.count > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: stats.average.toFixed(1),
      reviewCount: stats.count.toString(),
      bestRating: "5",
      worstRating: "1",
    };
  }

  if (additionalProperty.length > 0) {
    schema.additionalProperty = additionalProperty;
  }

  return schema;
}

export function generateProductListSchema(
  products: any[],
  locale: string = "fr",
  options?: { listId?: string; listName?: string }
) {
  const prefix = locale && locale !== "fr" ? `/${locale}` : "";
  const shopUrl = `${SITE_URL}${prefix}/shop`;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    ...(options?.listId ? { "@id": options.listId } : {}),
    name: options?.listName || "WEVINO Catalogue",
    url: shopUrl,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => {
      const name =
        typeof product.name === "object"
          ? product.name[locale] || product.name.fr || product.name.nl || product.name.en || product.name.de
          : product.name;
      return {
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}${prefix}/product/${product.slug}`,
        name,
      };
    }),
  };
}

export interface ArticleSchemaInput {
  type?: "Article" | "BlogPosting";
  canonicalUrl: string;
  headline: string;
  description: string;
  imageUrl: string;
  datePublished: string;
  dateModified?: string;
  locale: string;
  section?: string;
  keywords?: string[];
  wordCount?: number;
  readingMinutes?: number;
  authorName?: string;
  authorUrl?: string;
  brandName?: string;
  siteUrl?: string;
}

export function generateArticleSchema({
  type = "Article",
  canonicalUrl,
  headline,
  description,
  imageUrl,
  datePublished,
  dateModified,
  locale,
  section,
  keywords,
  wordCount,
  readingMinutes,
  authorName = FOUNDER_NAME,
  authorUrl,
  brandName = BRAND_NAME,
  siteUrl = SITE_URL,
}: ArticleSchemaInput) {
  const prefix = locale && locale !== "fr" ? `/${locale}` : "";
  const resolvedAuthorUrl = authorUrl || `${siteUrl}${prefix}/about`;

  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": canonicalUrl,
    headline,
    description,
    datePublished,
    dateModified: dateModified || datePublished,
    inLanguage: locale,
    ...(section ? { articleSection: section } : {}),
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(wordCount && wordCount > 0 ? { wordCount } : {}),
    ...(readingMinutes && readingMinutes > 0
      ? { timeRequired: `PT${Math.max(1, Math.round(readingMinutes))}M` }
      : {}),
    mainEntityOfPage: canonicalUrl,
    image: imageUrl,
    author: {
      "@type": "Person",
      name: authorName,
      url: resolvedAuthorUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: brandName,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/wevino-logo.jpg`,
      },
    },
  };
}
