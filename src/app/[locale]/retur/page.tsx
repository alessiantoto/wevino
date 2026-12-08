import { permanentRedirect } from "next/navigation";

export default async function LegacyReturPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const p = locale && locale !== "fr" ? `/${locale}` : "";
  permanentRedirect(`${p}/politica-de-retur`);
}
