import { setRequestLocale } from "next-intl/server";
import { getWeVinoWinesServer } from "@/lib/wevino-catalog";
import { generateBreadcrumbSchema, generateProductListSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/site-config";
import { ShopClientPage } from "./ShopClientPage";

export const revalidate = 604800;

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const wines = await getWeVinoWinesServer();
  const prefix = locale === "fr" ? "" : `/${locale}`;
  const canonicalUrl = `${SITE_URL}${prefix}/shop`;

  const shopLabel =
    locale === "nl"
      ? "Wijnlijst & Kelder"
      : locale === "en"
      ? "Wine List & Cellar"
      : locale === "de"
      ? "Weinkarte & Keller"
      : "Carte des Vins & Cave";

  const itemListId = `${canonicalUrl}#itemlist`;
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonicalUrl,
    name: `${shopLabel} | WEVINO`,
    url: canonicalUrl,
    inLanguage: locale,
    numberOfItems: wines.length,
    mainEntity: {
      "@id": itemListId,
    },
  };

  const productListSchema = generateProductListSchema(wines, locale, {
    listId: itemListId,
    listName: `${shopLabel} | WEVINO`,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "WeVino", url: locale === "fr" ? SITE_URL : `${SITE_URL}${prefix}` },
    { name: shopLabel, url: canonicalUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionSchema, productListSchema, breadcrumbSchema]).replace(/</g, "\\u003c"),
        }}
      />
      <ShopClientPage wines={wines} />
    </>
  );
}
