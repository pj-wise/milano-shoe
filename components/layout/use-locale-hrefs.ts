"use client";

import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { locales, type Locale } from "@/lib/i18n/config";
import { equivalentHref, type Href } from "@/lib/i18n/hrefs";
import { usePathname } from "@/lib/i18n/navigation";

/** For each locale, the equivalent of the current route (translated service slugs included). */
export function useLocaleHrefs(): { current: Locale; hrefs: Record<Locale, Href> } {
  const pathname = usePathname();
  const params = useParams() as Record<string, string | string[] | undefined>;
  const current = useLocale() as Locale;
  const hrefs = Object.fromEntries(locales.map((l) => [l, equivalentHref(pathname, params, l)])) as Record<Locale, Href>;
  return { current, hrefs };
}

export function rememberLocale(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax${secure}`;
}
