import type { ServiceId } from "./services";

/**
 * "What needs attention?" guided selector.
 * It never diagnoses, estimates or guarantees. It maps an item + issue to
 * questions the visitor can ask the shop, and to the related (published) service page, if any.
 */
export const selectorItems = ["shoes", "boots", "handbag", "briefcase", "luggage", "other"] as const;
export const selectorIssues = ["soles", "stitching", "zipper", "color", "hardware", "unsure"] as const;

export type SelectorItem = (typeof selectorItems)[number];
export type SelectorIssue = (typeof selectorIssues)[number];

const itemService: Record<SelectorItem, ServiceId | null> = {
  shoes: "shoes-boots",
  boots: "shoes-boots",
  handbag: "leather-goods",
  briefcase: "leather-goods",
  luggage: "luggage-zippers",
  other: null,
};

/** Message keys (under `selector.questions`) to show, in order. Always ends with general questions. */
export function questionsFor(item: SelectorItem, issue: SelectorIssue): string[] {
  const keys: string[] = [];
  keys.push(`issue.${issue}`);
  if (issue === "zipper" && item !== "luggage") keys.push("issue.zipperItem");
  if (item === "other") keys.push("item.other");
  keys.push("general.bring", "general.timing", "general.cost");
  return keys;
}

export function relatedService(item: SelectorItem, issue: SelectorIssue): ServiceId | null {
  if (issue === "zipper" && item === "other") return "luggage-zippers";
  return itemService[item];
}
