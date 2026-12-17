import { business } from "@/lib/business/facts";
import { openingHoursSpecification } from "@/lib/business/hours";
import { isSchemaEligible, type ServiceGroup } from "@/lib/business/services";
import type { Locale } from "@/lib/i18n/config";
import { localeTags } from "@/lib/i18n/config";
import { absoluteUrl } from "./metadata";

const BUSINESS_ID = () => `${absoluteUrl("/en")}#business`;

/**
 * LocalBusiness with exact NAP only. Deliberately omitted until verified:
 * openingHours (conflicting sources), geo coordinates, aggregateRating/review, priceRange, image, email.
 */
export function localBusinessJsonLd(locale: Locale, homePath: string) {
  const a = business.address.value;
  const hoursSpec = openingHoursSpecification();
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID(),
    name: business.name.value,
    alternateName: business.alternateName.value,
    url: absoluteUrl(homePath),
    telephone: business.telephone.value.e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.streetAddress,
      addressLocality: a.addressLocality,
      addressRegion: a.addressRegion,
      postalCode: a.postalCode,
      addressCountry: a.addressCountry,
    },
    inLanguage: localeTags[locale].lang,
    sameAs: [business.yelpUrl.value],
    ...(hoursSpec ? { openingHoursSpecification: hoursSpec } : {}),
  };
}

/** Service entries only for corroborated or owner-confirmed scope items. Returns null when none qualify. */
export function serviceJsonLd(service: ServiceGroup, itemNames: Record<string, string>, pagePath: string) {
  const eligible = service.items.filter(isSchemaEligible);
  if (eligible.length === 0) return null;
  return eligible.map((item) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: itemNames[item.id],
    serviceType: itemNames[item.id],
    url: absoluteUrl(pagePath),
    provider: { "@id": BUSINESS_ID() },
    areaServed: { "@type": "City", name: "Pasadena" },
  }));
}

export function breadcrumbJsonLd(trail: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: absoluteUrl(t.path),
    })),
  };
}

/** Serialize for a <script type="application/ld+json">, escaping "<" so content can't close the tag. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
