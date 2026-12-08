import { NextRequest, NextResponse } from "next/server";
import { generateWineListPdf } from "@/lib/wine-list-pdf";
import { getShippingConfig } from "@/app/actions/shipping";
import { getWeVinoWinesServer } from "@/lib/wevino-catalog";
import { getWeVinoPublicConfig } from "@/lib/wevino-settings";
import type { PdfOrderLang } from "@/lib/invoice-pdf";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawLang = (searchParams.get("lang") || "fr").toLowerCase();
  const lang: PdfOrderLang =
    rawLang === "nl" || rawLang === "en" || rawLang === "de" ? rawLang : "fr";

  const rawVat = (searchParams.get("vat") || "incl").toLowerCase();
  const vatHighlight: "incl" | "excl" = rawVat === "excl" ? "excl" : "incl";

  const forceDownload = searchParams.get("download") === "1";

  const [shippingCfg, wines, businessCfg] = await Promise.all([
    getShippingConfig().catch(() => null),
    getWeVinoWinesServer().catch(() => undefined),
    getWeVinoPublicConfig().catch(() => undefined),
  ]);

  const { bytes, fileName } = await generateWineListPdf(
    lang,
    vatHighlight,
    shippingCfg
      ? {
          freeShippingEnabled: shippingCfg.free_shipping_enabled,
          freeShippingThresholdEur: shippingCfg.free_shipping_threshold_eur,
          ratesEur: shippingCfg.shipping_rates_eur,
        }
      : undefined,
    wines,
    businessCfg
  );

  const body = Buffer.from(bytes);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${fileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
