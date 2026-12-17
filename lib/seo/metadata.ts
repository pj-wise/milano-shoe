import type { Metadata } from "next";
import { locales, localeTags, type Locale } from "@/lib/i18n/config";
import { alternatesFor, localizedPath, type Href } from "@/lib/i18n/hrefs";
import { isIndexable, siteOrigin } from "@/lib/validation/env";

export const absoluteUrl = (path: string) => `${siteOrigin}${path === "/" ? "" : path}`;

interface BuildMetadataInput {
  locale: Locale;
  title: string;
  description: string;
  siteName: string;
  ogAlt: string;
  /** Route for each locale (lets service pages map translated slugs). */
  hrefFor: (locale: Locale) => Href;
  noindex?: boolean;
}

/** Self-canonical per locale, hreflang for every locale + x-default (English), localized OG. */
export function buildMetadata({ locale, title, description, siteName, ogAlt, hrefFor, noindex }: BuildMetadataInput): Metadata {
  const paths = alternatesFor(hrefFor);
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = absoluteUrl(paths[l]);
  languages["x-default"] = absoluteUrl(paths.en);
  const canonical = absoluteUrl(paths[locale]);
  const index = isIndexable && !noindex;

  return {
    metadataBase: new URL(siteOrigin),
    title,
    description,
    alternates: { canonical, languages },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      url: canonical,
      siteName,
      title,
      description,
      locale: localeTags[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeTags[l].og),
      images: [{ url: `/images/og-${locale}.png`, width: 1200, height: 630, alt: ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/images/og-${locale}.png`],
    },
  };
}

export { localizedPath };
