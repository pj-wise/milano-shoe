import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/metadata";
import { isIndexable } from "@/lib/validation/env";

/** Preview builds block crawlers; production (with a confirmed NEXT_PUBLIC_SITE_URL) allows them. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/*/offline"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
