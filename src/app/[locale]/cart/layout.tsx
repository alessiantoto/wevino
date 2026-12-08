import type { Metadata } from "next";

const TITLES: Record<string, string> = {
  fr: "Mon Panier | WEVINO",
  nl: "Mijn Winkelmand | WEVINO",
  en: "Shopping Bag | WEVINO",
  de: "Warenkorb | WEVINO",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: TITLES[locale] || TITLES.fr,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
