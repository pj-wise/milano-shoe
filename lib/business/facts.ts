/**
 * Single source of truth for business facts.
 * Every fact records where it came from, whether the owner has confirmed it, and when it was last checked.
 * Do NOT add facts (hours, prices, turnaround, history, email, domain) without a source.
 */

export type Confirmation = "owner-confirmed" | "publicly-corroborated" | "unverified";

export interface SourcedFact<T> {
  value: T;
  status: Confirmation;
  sources: readonly SourceId[];
  lastVerified: string; // ISO date
}

export const SOURCES = {
  pasadenaDirectory: {
    name: "Pasadena Business Directory",
    url: "https://businesspasadena.com/entry/milano-shoe-service",
  },
  cobbler: {
    name: "Cobbler Shoe Repair directory",
    url: "https://www.cobblershoerepair.com/milano-shoe-service",
  },
  yellowPages: {
    name: "Yellow Pages",
    url: "https://www.yellowpages.com/pasadena-ca/mip/milano-shoe-repair-service-470832153",
  },
  merchantCircle: {
    name: "MerchantCircle",
    url: "https://www.merchantcircle.com/milano-shoe-repair-service-pasadena-ca",
  },
  yelp: {
    name: "Yelp (supplied link; page could not be retrieved during research)",
    url: "https://www.yelp.com/biz/milano-shoe-repair-service-pasadena",
  },
} as const;

export type SourceId = keyof typeof SOURCES;

const RESEARCHED = "2026-12-17";

export const business = {
  name: {
    value: "Milano Shoe Repair Service",
    status: "publicly-corroborated",
    sources: ["pasadenaDirectory", "cobbler", "yellowPages", "merchantCircle"],
    lastVerified: RESEARCHED,
  },
  alternateName: {
    value: "Milano Shoe Service",
    status: "publicly-corroborated",
    sources: ["pasadenaDirectory", "cobbler"],
    lastVerified: RESEARCHED,
  },
  address: {
    value: {
      streetAddress: "728 E Green St",
      addressLocality: "Pasadena",
      addressRegion: "CA",
      postalCode: "91101",
      addressCountry: "US",
    },
    status: "publicly-corroborated",
    sources: ["pasadenaDirectory", "cobbler", "yellowPages", "merchantCircle"],
    lastVerified: RESEARCHED,
  },
  telephone: {
    /** E.164 for tel: links and structured data. */
    value: { e164: "+16264499905", display: "(626) 449-9905", international: "+1 626-449-9905" },
    status: "publicly-corroborated",
    sources: ["pasadenaDirectory", "cobbler", "yellowPages", "merchantCircle"],
    lastVerified: RESEARCHED,
  },
  yelpUrl: {
    value: SOURCES.yelp.url,
    status: "unverified",
    sources: ["yelp"],
    lastVerified: RESEARCHED,
  },
  /** No official website or business email has been established. Keep null until the owner confirms. */
  website: { value: null, status: "unverified", sources: [], lastVerified: RESEARCHED },
  email: { value: null, status: "unverified", sources: [], lastVerified: RESEARCHED },
} as const satisfies Record<string, SourcedFact<unknown>>;

export const telHref = `tel:${business.telephone.value.e164}`;

const destination = encodeURIComponent("728 E Green St, Pasadena, CA 91101");
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

export function formatAddressLines() {
  const a = business.address.value;
  return [a.streetAddress, `${a.addressLocality}, ${a.addressRegion} ${a.postalCode}`] as const;
}
