import type { MetadataRoute } from "next";
import { DEMO_MODE } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  if (DEMO_MODE) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/paskyra", "/krepselis", "/uzsakymas"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
