import { NextResponse } from "next/server";
import { getCheckoutControls } from "@/app/actions/admin-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const controls = await getCheckoutControls();
    return NextResponse.json(
      {
        success: true,
        controls
      },
      {
        // CDN: majoritatea vizitelor de checkout nu mai invocă funcția. O modificare din admin
        // (ex. dezactivare ramburs) se propagă în maximum ~1 minut.
        headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        controls: {
          enable_home_delivery: true,
          enable_locker: false,
          enable_cod: true,
          enable_card: false,
          disabled_intl_countries: [],
        }
      },
      { status: 500 }
    );
  }
}
