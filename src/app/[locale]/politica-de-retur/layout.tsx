import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, DEFAULT_WEVINO_OG_IMAGE, getOgLocale } from "@/lib/seo-alternates";

const RETURN_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Politique de Retour & Transport DPD | WEVINO",
    description:
      "Droit de rétractation de 14 jours (B2C Belgique / UE) et garantie de remplacement en cas de dommage de transport DPD sur wevino.be.",
  },
  nl: {
    title: "Retourbeleid & DPD-Transport | WEVINO",
    description:
      "14 dagen herroepingsrecht (B2C België / EU) en vervangingsgarantie bij transportschade via DPD op wevino.be.",
  },
  en: {
    title: "Return Policy & DPD Shipping | WEVINO",
    description:
      "14-day right of withdrawal (B2C Belgium / EU) and replacement guarantee in case of DPD transit damage on wevino.be.",
  },
  de: {
    title: "Widerrufsrecht & DPD-Versand | WEVINO",
    description:
      "14-tägiges Widerrufsrecht (B2C Belgien / EU) und Ersatzgarantie bei DPD-Transportschäden auf wevino.be.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = RETURN_META[locale] || RETURN_META.fr;
  const alternates = buildLocaleAlternates("/politica-de-retur", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/politica-de-retur", locale),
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

export default function ReturnPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
