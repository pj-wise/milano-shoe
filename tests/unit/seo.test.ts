import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/i18n/navigation", async () => {
  const { routing } = await import("@/lib/i18n/routing");
  type P = { href: string | { pathname: string; params: { slug: string } }; locale: "en" | "es" | "zh-CN" };
  return {
    getPathname: ({ href, locale }: P) => {
      const internal = typeof href === "string" ? href : href.pathname;
      const map = routing.pathnames[internal as keyof typeof routing.pathnames];
      let path: string = typeof map === "string" ? map : map[locale];
      if (typeof href !== "string") path = path.replace("[slug]", href.params.slug);
      return `/${locale}${path === "/" ? "" : path}`;
    },
  };
});

const { localBusinessJsonLd, serializeJsonLd, serviceJsonLd, breadcrumbJsonLd } = await import("@/lib/seo/jsonld");
const { buildMetadata } = await import("@/lib/seo/metadata");
const { equivalentHref, localizedPath } = await import("@/lib/i18n/hrefs");
const { publishedServices } = await import("@/lib/business/services");
const { parsePublicEnv } = await import("@/lib/validation/env");
const { sanitizePayload } = await import("@/lib/analytics");

describe("LocalBusiness JSON-LD", () => {
  const ld = localBusinessJsonLd("en", "/en") as Record<string, unknown>;
  it("has exact NAP", () => {
    expect(ld.name).toBe("Milano Shoe Repair Service");
    expect(ld.telephone).toBe("+16264499905");
    expect(ld.address).toMatchObject({ streetAddress: "728 E Green St", postalCode: "91101", addressCountry: "US" });
  });
  it("omits unverified data", () => {
    for (const k of ["openingHours", "openingHoursSpecification", "geo", "aggregateRating", "review", "priceRange", "image", "email"])
      expect(ld).not.toHaveProperty(k);
  });
  it("escapes < when serialized", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("</script>");
  });
});

describe("Service JSON-LD", () => {
  it("is emitted only for corroborated scope", () => {
    const shoes = publishedServices.find((s) => s.id === "shoes-boots")!;
    const leather = publishedServices.find((s) => s.id === "leather-goods")!;
    const shoeLd = serviceJsonLd(shoes, { shoeRepair: "Shoe repair", boots: "Boots", dyeing: "Dyeing" }, "/en/services/shoes-and-boots");
    expect(shoeLd?.map((s) => s.name)).toEqual(["Shoe repair"]);
    expect(serviceJsonLd(leather, {}, "/x")).toBeNull();
  });
  it("breadcrumbs are positioned", () => {
    const b = breadcrumbJsonLd([{ name: "Home", path: "/en" }, { name: "Services", path: "/en/services" }]);
    expect(b.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });
});

describe("localized routing + metadata", () => {
  it("maps service slugs across locales", () => {
    expect(equivalentHref("/services/[slug]", { slug: "shoes-and-boots" }, "es")).toEqual({
      pathname: "/services/[slug]",
      params: { slug: "zapatos-y-botas" },
    });
    expect(localizedPath({ pathname: "/services/[slug]", params: { slug: "zapatos-y-botas" } }, "es")).toBe("/es/servicios/zapatos-y-botas");
    expect(equivalentHref("/services/[slug]", { slug: "nope" }, "es")).toBe("/services");
  });
  it("builds self-canonical + hreflang + x-default, noindex in preview", () => {
    const m = buildMetadata({ locale: "es", title: "t", description: "d", siteName: "s", ogAlt: "a", hrefFor: () => "/visit" });
    expect(String(m.alternates?.canonical)).toMatch(/\/es\/visitanos$/);
    const langs = m.alternates?.languages as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "es", "x-default", "zh-CN"]);
    expect(langs["x-default"]).toMatch(/\/en\/visit$/);
    expect(m.robots).toEqual({ index: false, follow: false });
  });
});

describe("env + analytics", () => {
  it("requires a site URL in production", () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SITE_STAGE: "production" })).toThrow();
    expect(parsePublicEnv({ NEXT_PUBLIC_SITE_STAGE: "production", NEXT_PUBLIC_SITE_URL: "https://example.com/" }).siteUrl).toBe("https://example.com");
    expect(parsePublicEnv({}).stage).toBe("preview");
  });
  it("analytics payloads never carry phone numbers or free text", () => {
    expect(sanitizePayload({ label: "(626) 449-9905" })).toEqual({});
    expect(sanitizePayload({ label: "shoes-boots", locale: "zh-CN" })).toEqual({ label: "shoes-boots", locale: "zh-CN" });
  });
});
