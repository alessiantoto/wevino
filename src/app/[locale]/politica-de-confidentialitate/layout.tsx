import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const PRIVACY_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Politique de Confidentialité (RGPD) | WEVINO",
    description:
      "Traitement des données personnelles et droits RGPD / AVG chez WeVino (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgique.",
  },
  nl: {
    title: "Privacybeleid (AVG / GDPR) | WEVINO",
    description:
      "Verwerking van persoonsgegevens en AVG / GDPR-rechten bij WeVino (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, België.",
  },
  en: {
    title: "Privacy Policy (GDPR) | WEVINO",
    description:
      "Personal data processing and GDPR rights at WeVino (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgium.",
  },
  de: {
    title: "Datenschutzerklärung (DSGVO) | WEVINO",
    description:
      "Verarbeitung personenbezogener Daten und DSGVO-Rechte bei WeVino (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgien.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = PRIVACY_META[locale] || PRIVACY_META.fr;
  const alternates = buildLocaleAlternates("/politica-de-confidentialitate", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/politica-de-confidentialitate", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
    },
  };
}

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
