import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import zh from "@/messages/zh-CN.json";

type Tree = Record<string, unknown>;
function flatten(obj: unknown, prefix = ""): Record<string, unknown> {
  if (obj === null || typeof obj !== "object") return { [prefix]: obj };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Tree)) Object.assign(out, flatten(v, prefix ? `${prefix}.${k}` : k));
  return out;
}
const placeholders = (s: unknown) => (typeof s === "string" ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : []);

const flatEn = flatten(en);
const others = { es: flatten(es), "zh-CN": flatten(zh) };

// Brief: never imply Italian origin, certification, years in business, same-day, pricing, guarantees or green claims.
const FORBIDDEN = /italian|italy|itali|certif|same[- ]day|since (19|20)\d\d|years of experience|award|\$\s?\d|guarantee(d)?\b|eco-?friendly|sustainab|意大利|认证|当天完成|保证|italiano|certificad|garantiz/i;

describe("localized messages", () => {
  it.each(Object.entries(others))("%s has exactly the same keys as en", (_l, flat) => {
    expect(Object.keys(flat).sort()).toEqual(Object.keys(flatEn).sort());
  });
  it.each(Object.entries(others))("%s keeps every ICU placeholder", (_l, flat) => {
    for (const [k, v] of Object.entries(flatEn)) expect(placeholders(flat[k]), k).toEqual(placeholders(v));
  });
  it.each([["en", flatEn], ...Object.entries(others)] as const)("%s has no empty strings outside unpublished services", (_l, flat) => {
    for (const [k, v] of Object.entries(flat)) if (!k.startsWith("services.care-finishing")) expect(v, k).not.toBe("");
  });
  it.each([["en", flatEn], ...Object.entries(others)] as const)("%s makes no unsupported claims", (_l, flat) => {
    for (const [k, v] of Object.entries(flat)) if (typeof v === "string") expect(v, k).not.toMatch(FORBIDDEN);
  });
  it("Spanish uses accents (not ASCII-stripped)", () => {
    expect(JSON.stringify(es)).toMatch(/reparación/);
  });
});
