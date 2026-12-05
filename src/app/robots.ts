import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/feeds/google-merchant"],
      disallow: ["/admin", "/api/", "/auth/", "/checkout", "/ro/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
