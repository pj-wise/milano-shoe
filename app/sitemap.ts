import type { MetadataRoute } from "next";
import { publishedServices } from "@/lib/business/services";
import { locales, type Locale } from "@/lib/i18n/config";
import { alternatesFor, type Href } from "@/lib/i18n/hrefs";
import { absoluteUrl } from "@/lib/seo/metadata";

/** Localized sitemap: one entry per locale per page, each with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes: ((l: Locale) => Href)[] = [
    () => "/",
    () => "/services",
    ...publishedServices.map((s) => (l: Locale): Href => ({ pathname: "/services/[slug]", params: { slug: s.slug[l] } })),
    () => "/about",
    () => "/visit",
    () => "/privacy",
  ];
  return routes.flatMap((hrefFor) => {
    const paths = alternatesFor(hrefFor);
    const languages = Object.fromEntries([
      ...locales.map((l) => [l, absoluteUrl(paths[l])]),
      ["x-default", absoluteUrl(paths.en)],
    ]);
    return locales.map((l) => ({ url: absoluteUrl(paths[l]), alternates: { languages } }));
  });
}
