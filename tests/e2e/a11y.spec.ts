import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ALL_PAGES } from "./pages";

/** Automated axe checks (WCAG 2.0/2.1/2.2 A + AA). Not a substitute for manual testing. */
for (const path of ALL_PAGES) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("axe: open language menu and mobile selector state", async ({ page }) => {
  await page.goto("/zh-CN");
  await page.getByText("箱包", { exact: true }).first().click();
  await page.getByText("拉链故障").click();
  // Let the 240ms result fade finish so axe measures final contrast, not a mid-transition frame.
  await page.waitForFunction(() => [...document.querySelectorAll("ol")].every((o) => getComputedStyle(o).opacity === "1"));
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
