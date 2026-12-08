import type { Metadata } from "next";

const TITLES: Record<string, string> = {
  fr: "Finaliser ma commande | WEVINO",
  nl: "Bestelling afronden | WEVINO",
  en: "Checkout | WEVINO",
  de: "Bestellung abschließen | WEVINO",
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

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
