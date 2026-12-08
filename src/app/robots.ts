import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/feeds/google-merchant"],
        disallow: [
          "/admin",
          "/api/",
          "/auth/",
          "/checkout",
          "/*/checkout",
          "/cart",
          "/*/cart",
          "/orders",
          "/*/orders",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
