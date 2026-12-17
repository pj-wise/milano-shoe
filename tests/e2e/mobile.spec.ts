import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("mobile menu traps focus, locks scroll, closes on Escape and restores focus", async ({ page }) => {
  await page.goto("/en");
  const trigger = page.getByRole("button", { name: "Menu" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await expect(dialog.getByRole("button", { name: "Close menu" })).toBeFocused();
  // Tab around: focus must stay in the dialog.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("mobile menu navigates", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Craft" }).click();
  await expect(page).toHaveURL(/\/en\/about$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("sticky Call / Directions bar is visible and doesn't cover the footer", async ({ page }) => {
  await page.goto("/en/services/shoes-and-boots");
  const bar = page.getByRole("navigation", { name: "Quick contact" });
  await expect(bar).toBeVisible();
  await expect(bar.locator('a[href^="tel:"]')).toHaveAttribute("href", "tel:+16264499905");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const footerBottom = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().bottom);
  const barTop = await bar.evaluate((b) => b.getBoundingClientRect().top);
  expect(footerBottom).toBeLessThanOrEqual(barTop + 1);
});

test("critical contact is visible without opening the menu", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator('header a[href="tel:+16264499905"]').first()).toBeVisible();
  for (const el of await page.locator("a, button").all()) {
    if (!(await el.isVisible())) continue;
    const box = await el.boundingBox();
    const inline = await el.evaluate((e) => getComputedStyle(e).display === "inline" && e.closest("p, li address") !== null);
    if (box && !inline) expect(Math.min(box.height, box.width), await el.evaluate((e) => e.outerHTML.slice(0, 80))).toBeGreaterThanOrEqual(44);
  }
});
