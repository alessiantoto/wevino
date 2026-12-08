import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, DEFAULT_WEVINO_OG_IMAGE, getOgLocale } from "@/lib/seo-alternates";

const CONTACT_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Contact & Retrait Liedekerke | WEVINO",
    description:
      "Contactez Jurgen De Weghe (WeVino) à Liedekerke : +32 475 39 87 55, jdeweghe@wevino.be. Expédition DPD 48h ou retrait gratuit sur RDV.",
  },
  nl: {
    title: "Contact & Afhaling Liedekerke | WEVINO",
    description:
      "Contacteer Jurgen De Weghe (WeVino) in Liedekerke: +32 475 39 87 55, jdeweghe@wevino.be. DPD-verzending ~48u of gratis afhaling op afspraak.",
  },
  en: {
    title: "Contact & Liedekerke Pickup | WEVINO",
    description:
      "Contact Jurgen De Weghe (WeVino) in Liedekerke: +32 475 39 87 55, jdeweghe@wevino.be. 48h DPD shipping or free collection by appointment.",
  },
  de: {
    title: "Kontakt & Abholung Liedekerke | WEVINO",
    description:
      "Kontaktieren Sie Jurgen De Weghe (WeVino) in Liedekerke: +32 475 39 87 55, jdeweghe@wevino.be. DPD-Versand 48 Std. oder kostenlose Abholung nach Vereinbarung.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = CONTACT_META[locale] || CONTACT_META.fr;
  const alternates = buildLocaleAlternates("/contact", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/contact", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
      images: [DEFAULT_WEVINO_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [DEFAULT_WEVINO_OG_IMAGE.url],
    },
  };
}

import { generateBreadcrumbSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/site-config";

export default async function ContactLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = CONTACT_META[locale] || CONTACT_META.fr;
  const url = buildLocaleUrl("/contact", locale);
  const homeUrl = locale === "fr" ? SITE_URL : `${SITE_URL}/${locale}`;
  const label = locale === "de" ? "Kontakt" : "Contact";

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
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
