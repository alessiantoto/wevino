import { NextResponse } from "next/server";
import { getShippingConfig } from "@/app/actions/shipping";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getShippingConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
