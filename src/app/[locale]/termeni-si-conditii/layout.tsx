import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, DEFAULT_WEVINO_OG_IMAGE, getOgLocale } from "@/lib/seo-alternates";

const TERMS_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Conditions Générales de Vente | WEVINO",
    description:
      "Conditions générales de vente WeVino (Liedekerke, Belgique) : prix HTVA & TVAC 21%, livraison DPD dans 22 pays UE (≤20 kg) et retrait gratuit.",
  },
  nl: {
    title: "Algemene Verkoopvoorwaarden | WEVINO",
    description:
      "Algemene verkoopvoorwaarden WeVino (Liedekerke, België): prijzen excl. & incl. 21% btw, DPD-levering in 22 EU-landen (≤20 kg) en gratis afhaling.",
  },
  en: {
    title: "Terms & Conditions of Sale | WEVINO",
    description:
      "WeVino Terms & Conditions of Sale (Liedekerke, Belgium): Excl. & Incl. 21% VAT pricing, DPD delivery across 22 EU countries (≤20 kg) and free pickup.",
  },
  de: {
    title: "Allgemeine Geschäftsbedingungen | WEVINO",
    description:
      "Allgemeine Verkaufsbedingungen WeVino (Liedekerke, Belgien): Preise Exkl. & Inkl. 21% MwSt., DPD-Versand in 22 EU-Länder (≤20 kg) und kostenlose Abholung.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = TERMS_META[locale] || TERMS_META.fr;
  const alternates = buildLocaleAlternates("/termeni-si-conditii", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/termeni-si-conditii", locale),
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

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
