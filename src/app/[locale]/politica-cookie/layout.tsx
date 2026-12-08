import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, DEFAULT_WEVINO_OG_IMAGE, getOgLocale } from "@/lib/seo-alternates";

const COOKIE_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Politique Cookies | WEVINO",
    description:
      "Informations sur les cookies techniques et préférences de confidentialité sur wevino.be (langue FR/NL/EN/DE, affichage HTVA/TVAC 21%, vérification +18 ans).",
  },
  nl: {
    title: "Cookiebeleid | WEVINO",
    description:
      "Informatie over technische cookies en privacyvoorkeuren op wevino.be (taal FR/NL/EN/DE, btw-weergave excl./incl. 21%, +18 jaar verificatie).",
  },
  en: {
    title: "Cookie Policy | WEVINO",
    description:
      "Details on essential technical cookies and privacy preferences on wevino.be (FR/NL/EN/DE language, Excl./Incl. 21% VAT display, 18+ age verification).",
  },
  de: {
    title: "Cookie-Richtlinie | WEVINO",
    description:
      "Informationen zu technisch notwendigen Cookies und Datenschutzeinstellungen auf wevino.be (Sprache FR/NL/EN/DE, MwSt.-Anzeige exkl./inkl. 21%, +18-Prüfung).",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = COOKIE_META[locale] || COOKIE_META.fr;
  const alternates = buildLocaleAlternates("/politica-cookie", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/politica-cookie", locale),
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

export default function CookiePolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
