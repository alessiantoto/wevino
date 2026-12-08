import { NextResponse } from "next/server";
import { getShippingConfig } from "@/app/actions/shipping";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getShippingConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
