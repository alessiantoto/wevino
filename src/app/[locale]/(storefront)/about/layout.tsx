import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const ABOUT_META: Record<
  string,
  { title: string; description: string; imageAlt: string }
> = {
  fr: {
    title: "À Propos de WeVino | Cave Digitale depuis 2007 — Liedekerke",
    description:
      "Fondé en 2007 par Jurgen De Weghe à Liedekerke, WeVino sélectionne 94+ Grands Crus et vins d'auteur à prix directs, sans intermédiaires.",
    imageAlt: "WeVino — Cave d'exception à Liedekerke depuis 2007",
  },
  nl: {
    title: "Over WeVino | Digitale Wijnkelder sinds 2007 — Liedekerke",
    description:
      "Opgericht in 2007 door Jurgen De Weghe in Liedekerke, selecteert WeVino 94+ Grands Crus en topwijnen aan directe prijzen zonder tussenpersonen.",
    imageAlt: "WeVino — Uitzonderlijke wijnkelder in Liedekerke sinds 2007",
  },
  en: {
    title: "About WeVino | Digital Wine Cellar since 2007 — Liedekerke",
    description:
      "Founded in 2007 by Jurgen De Weghe in Liedekerke, WeVino curates 94+ Grand Crus and fine estate wines at direct prices without middlemen.",
    imageAlt: "WeVino — Fine wine cellar in Liedekerke since 2007",
  },
  de: {
    title: "Über WeVino | Digitaler Weinkeller seit 2007 — Liedekerke",
    description:
      "2007 von Jurgen De Weghe in Liedekerke gegründet, wählt WeVino 94+ Grands Crus und Spitzenweine zu Direktpreisen ohne Zwischenhändler aus.",
    imageAlt: "WeVino — Spitzenweinkeller in Liedekerke seit 2007",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = ABOUT_META[locale] || ABOUT_META.fr;
  const alternates = buildLocaleAlternates("/about", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/about", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
      images: [
        {
          url: "/images/wine/cellar-crates.jpg",
          width: 1200,
          height: 630,
          alt: copy.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: ["/images/wine/cellar-crates.jpg"],
    },
  };
}

import { generateBreadcrumbSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/site-config";

export default async function AboutLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = ABOUT_META[locale] || ABOUT_META.fr;
  const url = buildLocaleUrl("/about", locale);
  const homeUrl = locale === "fr" ? SITE_URL : `${SITE_URL}/${locale}`;
  const label =
    locale === "nl" ? "Over Ons" : locale === "en" ? "About Us" : locale === "de" ? "Über uns" : "À Propos";

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "@id": url,
      name: copy.title,
      description: copy.description,
      url,
      inLanguage: locale,
    },
    generateBreadcrumbSchema([
      { name: "WeVino", url: homeUrl },
      { name: label, url },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
