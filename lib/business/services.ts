import type { Locale } from "@/lib/i18n/config";

/**
 * Service scope.
 * - "corroborated": consistently listed as the shop's primary service across public sources.
 * - "listed": appears in at least one public directory listing (Dec 2026 research) but the owner has not confirmed it.
 *   Copy for these must say "ask the shop" / "call to confirm", never promise.
 * - "proposed": a category suggested by the design brief with no public source. Never published.
 *
 * `ownerConfirmed` flips to true only after the owner approves scope and wording.
 * Only `published` groups get a page; Service JSON-LD is emitted only for corroborated or owner-confirmed items.
 */
export type ScopeStatus = "corroborated" | "listed" | "proposed";

export type ScopeItemId =
  | "shoeRepair"
  | "boots"
  | "dyeing"
  | "handbags"
  | "briefcases"
  | "leatherSuede"
  | "luggage"
  | "zippers"
  | "soleHeel"
  | "conditioning";

export interface ScopeItem {
  id: ScopeItemId;
  status: ScopeStatus;
  ownerConfirmed: boolean;
}

export type ServiceId = "shoes-boots" | "leather-goods" | "luggage-zippers" | "care-finishing";

export interface ServiceGroup {
  id: ServiceId;
  number: string;
  published: boolean;
  /** Stable, localized URL slugs. Changing one breaks links: add a redirect if you must. */
  slug: Record<Locale, string>;
  illustration: "shoe" | "bag" | "luggage" | "brush";
  items: readonly ScopeItem[];
}

export const services: readonly ServiceGroup[] = [
  {
    id: "shoes-boots",
    number: "01",
    published: true,
    slug: { en: "shoes-and-boots", es: "zapatos-y-botas", "zh-CN": "shoes-and-boots" },
    illustration: "shoe",
    items: [
      { id: "shoeRepair", status: "corroborated", ownerConfirmed: false },
      { id: "boots", status: "listed", ownerConfirmed: false },
      { id: "dyeing", status: "listed", ownerConfirmed: false },
    ],
  },
  {
    id: "leather-goods",
    number: "02",
    published: true,
    slug: { en: "leather-goods", es: "articulos-de-piel", "zh-CN": "leather-goods" },
    illustration: "bag",
    items: [
      { id: "handbags", status: "listed", ownerConfirmed: false },
      { id: "briefcases", status: "listed", ownerConfirmed: false },
      { id: "leatherSuede", status: "listed", ownerConfirmed: false },
    ],
  },
  {
    id: "luggage-zippers",
    number: "03",
    published: true,
    slug: { en: "luggage-and-zippers", es: "maletas-y-cierres", "zh-CN": "luggage-and-zippers" },
    illustration: "luggage",
    items: [
      { id: "luggage", status: "listed", ownerConfirmed: false },
      { id: "zippers", status: "listed", ownerConfirmed: false },
    ],
  },
  {
    // Proposed by the brief (sole/heel, conditioning, polishing). No public source: stays unpublished until owner approval.
    id: "care-finishing",
    number: "04",
    published: false,
    slug: { en: "care-and-finishing", es: "cuidado-y-acabado", "zh-CN": "care-and-finishing" },
    illustration: "brush",
    items: [
      { id: "soleHeel", status: "proposed", ownerConfirmed: false },
      { id: "conditioning", status: "proposed", ownerConfirmed: false },
    ],
  },
];

export const publishedServices = services.filter((s) => s.published);

export function isSchemaEligible(item: ScopeItem) {
  return item.ownerConfirmed || item.status === "corroborated";
}

export function findServiceBySlug(slug: string, locale?: Locale) {
  return publishedServices.find((s) =>
    locale ? s.slug[locale] === slug : Object.values(s.slug).includes(slug),
  );
}

export function getService(id: ServiceId) {
  return publishedServices.find((s) => s.id === id);
}
