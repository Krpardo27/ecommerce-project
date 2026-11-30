import type { MetadataRoute } from "next";
import { siteOrigin } from "@/src/utils/metadata";

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/mi-cuenta", "/admin", "/dashboard", "/order", "/api/", "/auth/", "/cart", "/checkout", "/favoritos"] },
    sitemap: origin && new URL("/sitemap.xml", origin).href,
  };
}