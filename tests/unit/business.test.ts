import { describe, expect, it } from "vitest";
import { business, directionsUrl, formatAddressLines, telHref } from "@/lib/business/facts";
import { hours, openingHoursSpecification } from "@/lib/business/hours";
import { isSchemaEligible, publishedServices, services, findServiceBySlug } from "@/lib/business/services";
import { questionsFor, relatedService, selectorIssues, selectorItems } from "@/lib/business/selector";
import { approvedGallery } from "@/lib/business/gallery";
import en from "@/messages/en.json";
import { locales } from "@/lib/i18n/config";

describe("business facts", () => {
  it("has the exact corroborated NAP", () => {
    expect(business.name.value).toBe("Milano Shoe Repair Service");
    expect(formatAddressLines()).toEqual(["728 E Green St", "Pasadena, CA 91101"]);
    expect(business.address.value.addressCountry).toBe("US");
    expect(telHref).toBe("tel:+16264499905");
    expect(business.telephone.value.display).toBe("(626) 449-9905");
  });
  it("uses the specified Google Maps directions URL", () => {
    expect(directionsUrl).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=728%20E%20Green%20St%2C%20Pasadena%2C%20CA%2091101",
    );
  });
  it("does not assume a website or email", () => {
    expect(business.website.value).toBeNull();
    expect(business.email.value).toBeNull();
  });
});

describe("hours", () => {
  it("are unconfirmed, so no openingHours are emitted", () => {
    expect(hours.confirmed).toBeNull();
    expect(openingHoursSpecification()).toBeUndefined();
  });
  it("map to schema.org once confirmed", () => {
    const spec = openingHoursSpecification({
      publicListings: [],
      confirmed: {
        verifiedOn: "2027-01-05",
        verifiedBy: "Owner, by phone",
        schedule: [
          { day: "mo", opens: "08:00", closes: "18:00" },
          { day: "su", opens: null, closes: null },
        ],
      },
    });
    expect(spec).toEqual([{ "@type": "OpeningHoursSpecification", dayOfWeek: "Monday", opens: "08:00", closes: "18:00" }]);
  });
});

describe("services", () => {
  it("never publishes proposed scope", () => {
    for (const s of publishedServices) for (const i of s.items) expect(i.status).not.toBe("proposed");
    expect(services.find((s) => s.id === "care-finishing")?.published).toBe(false);
  });
  it("has unique slugs per locale that resolve back", () => {
    for (const l of locales) {
      const slugs = publishedServices.map((s) => s.slug[l]);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const s of publishedServices) expect(findServiceBySlug(s.slug[l], l)?.id).toBe(s.id);
    }
  });
  it("only corroborated or owner-confirmed items are schema-eligible", () => {
    expect(isSchemaEligible({ id: "boots", status: "listed", ownerConfirmed: false })).toBe(false);
    expect(isSchemaEligible({ id: "shoeRepair", status: "corroborated", ownerConfirmed: false })).toBe(true);
    expect(isSchemaEligible({ id: "boots", status: "listed", ownerConfirmed: true })).toBe(true);
  });
  it("gallery is empty until consented images exist", () => {
    expect(approvedGallery).toHaveLength(0);
  });
});

describe("repair selector", () => {
  const q = en.selector.questions as Record<string, Record<string, string>>;
  it.each(selectorItems.flatMap((i) => selectorIssues.map((s) => [i, s] as const)))("%s + %s yields existing questions and a published service", (item, issue) => {
    for (const key of questionsFor(item, issue)) {
      const [group, name] = key.split(".") as [string, string];
      expect(q[group]?.[name], key).toBeTruthy();
    }
    const related = relatedService(item, issue);
    if (related) expect(publishedServices.some((s) => s.id === related)).toBe(true);
  });
});
