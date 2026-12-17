import type { SourceId } from "./facts";

/**
 * Opening hours. Public listings conflict (see `publicListings`), so `confirmed` stays null
 * until the owner verifies the full schedule. While null, the UI shows "Call to confirm today's hours"
 * and structured data omits openingHours.
 */

export type DayKey = "mo" | "tu" | "we" | "th" | "fr" | "sa" | "su";
export interface DayHours {
  day: DayKey;
  /** 24h "HH:MM" or null when closed. */
  opens: string | null;
  closes: string | null;
}

export interface ConfirmedHours {
  schedule: readonly DayHours[];
  verifiedOn: string; // ISO date the owner confirmed
  verifiedBy: string; // e.g. "Owner, by phone"
}

export interface HoursConfig {
  confirmed: ConfirmedHours | null;
  publicListings: readonly { source: SourceId; summary: string }[];
}

export const hours: HoursConfig = {
  confirmed: null,
  publicListings: [
    { source: "pasadenaDirectory", summary: "Mon–Fri 8–6, Sat 9–4, Sun closed" },
    { source: "cobbler", summary: "Mon–Fri 8–6, Sat 8–4, Sun closed" },
    { source: "yellowPages", summary: "Mon–Fri 7–7, Sat 9–5:30, Sun closed" },
  ],
};

const SCHEMA_DAY: Record<DayKey, string> = {
  mo: "Monday",
  tu: "Tuesday",
  we: "Wednesday",
  th: "Thursday",
  fr: "Friday",
  sa: "Saturday",
  su: "Sunday",
};

/** schema.org OpeningHoursSpecification, or undefined when hours are not owner-confirmed. */
export function openingHoursSpecification(config: HoursConfig = hours) {
  if (!config.confirmed) return undefined;
  return config.confirmed.schedule
    .filter((d) => d.opens && d.closes)
    .map((d) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAY[d.day],
      opens: d.opens,
      closes: d.closes,
    }));
}
