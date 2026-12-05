import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const ORDERS_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Mes Commandes & Suivi | WEVINO",
    description:
      "Consultez vos commandes WeVino récentes sur cet appareil, téléchargez votre récapitulatif ou contactez Jurgen De Weghe pour suivre ou modifier une commande.",
  },
  nl: {
    title: "Mijn Bestellingen & Opvolging | WEVINO",
    description:
      "Bekijk uw recente WeVino-bestellingen op dit apparaat, download uw overzicht of neem contact op met Jurgen De Weghe voor opvolging of aanpassing.",
  },
  en: {
    title: "My Orders & Tracking | WEVINO",
    description:
      "View your recent WeVino orders on this device, download your summary, or contact Jurgen De Weghe to track or update an order.",
  },
  de: {
    title: "Meine Bestellungen & Sendungsverfolgung | WEVINO",
    description:
      "Sehen Sie Ihre letzten WeVino-Bestellungen auf diesem Gerät ein, laden Sie Ihre Zusammenfassung herunter oder kontaktieren Sie Jurgen De Weghe zur Bestellverfolgung.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = ORDERS_META[locale] || ORDERS_META.fr;
  const alternates = buildLocaleAlternates("/orders", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/orders", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
    },
  };
}

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
