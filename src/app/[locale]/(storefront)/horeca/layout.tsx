import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const HORECA_META: Record<
  string,
  { title: string; description: string; imageAlt: string }
> = {
  fr: {
    title: "HoReCa, Restaurants & Allocations B2B | WEVINO",
    description:
      "Tarifs professionnels HTVA en un clic pour restaurants, sommeliers et cadeaux d'affaires. 94+ cuvées en stock à Liedekerke, livraison DPD (BE, NL, LU, DE, FR) ou retrait gratuit.",
    imageAlt: "WeVino — Carte des Vins & Allocations HoReCa / B2B",
  },
  nl: {
    title: "Horeca, Restaurants & B2B Allocaties | WEVINO",
    description:
      "Professionele prijzen excl. btw in één klik voor restaurants, sommeliers en relatiegeschenken. 94+ wijnen op stock in Liedekerke, DPD-levering of gratis afhaling.",
    imageAlt: "WeVino — Wijnkaart & Horeca / B2B Allocaties",
  },
  en: {
    title: "HoReCa, Restaurants & B2B Allocations | WEVINO",
    description:
      "One-click Excl. VAT trade pricing for restaurants, sommeliers and corporate gifts. 94+ cuvées in stock in Liedekerke, DPD shipping (BE, NL, LU, DE, FR) or free pickup.",
    imageAlt: "WeVino — Wine List & HoReCa / B2B Allocations",
  },
  de: {
    title: "HoReCa, Gastronomie & B2B-Allokationen | WEVINO",
    description:
      "Nettopreise Exkl. MwSt. mit einem Klick für Restaurants, Sommeliers und Firmengeschenke. 94+ Weine auf Lager in Liedekerke, DPD-Versand (BE, NL, LU, DE, FR) oder kostenlose Abholung.",
    imageAlt: "WeVino — Weinkarte & HoReCa / B2B-Allokationen",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = HORECA_META[locale] || HORECA_META.fr;
  const alternates = buildLocaleAlternates("/horeca", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/horeca", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
      images: [
        {
          url: "/images/wine/vineyard-tasting.jpg",
          width: 1200,
          height: 630,
          alt: copy.imageAlt,
        },
      ],
    },
  };
}

export default function HorecaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
