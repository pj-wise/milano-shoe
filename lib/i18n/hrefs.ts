import { locales, type Locale } from "./config";
import { getPathname } from "./navigation";
import type { AppPathname } from "./routing";
import { findServiceBySlug } from "@/lib/business/services";

export type Href =
  | Exclude<AppPathname, "/services/[slug]">
  | { pathname: "/services/[slug]"; params: { slug: string } };

/** Localized path (with locale prefix) for an internal route. */
export function localizedPath(href: Href, locale: Locale): string {
  return getPathname({ href, locale } as Parameters<typeof getPathname>[0]);
}

/**
 * Equivalent route in another locale. Service slugs are translated via the service config,
 * so /en/services/shoes-and-boots <-> /es/servicios/zapatos-y-botas.
 */
export function equivalentHref(pathname: string, params: Record<string, string | string[] | undefined>, target: Locale): Href {
  if (pathname === "/services/[slug]") {
    const slug = typeof params.slug === "string" ? params.slug : "";
    const service = findServiceBySlug(slug);
    return service ? { pathname: "/services/[slug]", params: { slug: service.slug[target] } } : "/services";
  }
  const known: AppPathname[] = ["/", "/services", "/about", "/visit", "/privacy", "/offline"];
  return (known.includes(pathname as AppPathname) ? pathname : "/") as Href;
}

/** Map of locale -> localized path, for hreflang alternates. */
export function alternatesFor(hrefFor: (locale: Locale) => Href) {
  return Object.fromEntries(locales.map((l) => [l, localizedPath(hrefFor(l), l)])) as Record<Locale, string>;
}
