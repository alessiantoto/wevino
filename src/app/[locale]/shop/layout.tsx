import type { Metadata } from "next";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const SHOP_META: Record<
  string,
  { title: string; description: string; imageAlt: string }
> = {
  fr: {
    title: "Carte des Vins & Catalogue Sommelier | WEVINO",
    description:
      "Explorez la cave interactive WeVino : 94+ vins en stock réel (Bordeaux Classés, Meursault 1er Cru, Barolo, Priorat). Prix HTVA & TVAC 21%, livraison DPD dans 22 pays de l'UE ≤20 kg (BE €12, offert ≥ €250 Belgique uniquement ; NL/LU/DE €18, FR €25 ; UE €29–€65) ou retrait à Liedekerke.",
    imageAlt: "WEVINO — Carte des Vins & Cave Sommelier",
  },
  nl: {
    title: "Wijnlijst & Sommelier Catalogus | WEVINO",
    description:
      "Ontdek de interactieve kelder van WeVino: 94+ wijnen op reële voorraad (Bordeaux Classés, Meursault 1er Cru, Barolo, Priorat). Prijzen excl. & incl. 21% btw, DPD-levering in 22 EU-landen ≤20 kg (BE €12, gratis ≥ €250 enkel België; NL/LU/DE €18, FR €25; EU €29–€65) of afhaling in Liedekerke.",
    imageAlt: "WEVINO — Wijnlijst & Sommelier Kelder",
  },
  en: {
    title: "Wine List & Sommelier Catalog | WEVINO",
    description:
      "Explore the interactive WeVino cellar: 94+ wines in real stock (Classified Bordeaux, Meursault 1er Cru, Barolo, Priorat). Excl. & Incl. 21% VAT pricing, DPD shipping across 22 EU countries ≤20 kg (BE €12, free ≥ €250 Belgium only; NL/LU/DE €18, FR €25; EU €29–€65) or pickup in Liedekerke.",
    imageAlt: "WEVINO — Wine List & Sommelier Cellar",
  },
  de: {
    title: "Weinkarte & Sommelier-Katalog | WEVINO",
    description:
      "Entdecken Sie den interaktiven WeVino-Weinkeller: 94+ Weine im Echtbestand (Klassifizierte Bordeaux, Meursault 1er Cru, Barolo, Priorat). Preise Exkl. & Inkl. 21% MwSt., DPD-Versand in 22 EU-Länder ≤20 kg (BE €12, gratis ≥ €250 nur Belgien; NL/LU/DE €18, FR €25; EU €29–€65) oder Abholung in Liedekerke.",
    imageAlt: "WEVINO — Weinkarte & Sommelier-Keller",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = SHOP_META[locale] || SHOP_META.fr;
  const alternates = buildLocaleAlternates("/shop", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/shop", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
      images: [
        {
          url: "/images/wine/hero-cellar.jpg",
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
      images: ["/images/wine/hero-cellar.jpg"],
    },
  };
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
