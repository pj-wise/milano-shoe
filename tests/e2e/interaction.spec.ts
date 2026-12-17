import { expect, test } from "@playwright/test";

test("skip link is first in tab order and moves focus to main", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("language menu: keyboard, Escape restores focus, equivalent route and persistent cookie", async ({ page, context }) => {
  await page.goto("/en/services/shoes-and-boots");
  const button = page.getByRole("button", { name: /Language/ });
  await button.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("list", { name: "Choose a language" }).getByRole("link", { name: "English (current language)" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "false");

  await button.click();
  await page.getByRole("list", { name: "Choose a language" }).getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(/\/es\/servicios\/zapatos-y-botas$/);
  await expect(page.locator("h1")).toHaveText("Zapatos y botas");
  const cookie = (await context.cookies()).find((c) => c.name === "NEXT_LOCALE");
  expect(cookie?.value).toBe("es");

  // Root now honors the stored preference.
  await page.goto("/");
  await expect(page).toHaveURL(/\/es$/);
});

test("desktop nav marks the current page", async ({ page }) => {
  await page.goto("/en/visit");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Visit" })).toHaveAttribute("aria-current", "page");
});

test("repair selector suggests questions, never prices, and links the related service", async ({ page }) => {
  await page.goto("/en");
  const region = page.locator("#selector-title").locator("..").locator("..");
  await page.getByText("Boots", { exact: true }).click();
  await page.getByText("Zipper trouble").click();
  await expect(page.getByText("Ask whether the zipper needs a new pull or slider")).toBeVisible();
  await expect(page.getByText("Mention what the zipper is on.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Related service: Shoes & boots" })).toHaveAttribute("href", "/en/services/shoes-and-boots");
  await expect(region).not.toContainText("$");
  // Keyboard: radios are operable with arrows.
  await page.getByRole("radio", { name: "Boots" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Handbag" })).toBeChecked();
  await expect(page.getByRole("link", { name: "Related service: Leather goods" })).toBeVisible();
});

test("FAQ disclosures work with keyboard", async ({ page }) => {
  await page.goto("/en/services/leather-goods");
  const summary = page.locator("summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("content, contact links and language links still work", async ({ page }) => {
    await page.goto("/zh-CN");
    await expect(page.locator("h1")).toHaveText("美好之物，值得再续新生。");
    await expect(page.locator('a[href="tel:+16264499905"]').first()).toBeVisible();
    await expect(page.getByRole("link", { name: /鞋靴/ }).first()).toBeVisible();
    await page.getByRole("contentinfo").getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL(/\/es$/);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("decorative animation is disabled", async ({ page }) => {
    await page.goto("/en");
    const duration = await page.locator(".hero-art").evaluate((el) => getComputedStyle(el).animationName);
    expect(duration).toBe("none");
  });
});

test("forced colors keeps buttons bordered", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/en");
  const border = await page.locator(".btn").first().evaluate((el) => getComputedStyle(el).borderTopStyle);
  expect(border).toBe("solid");
});

const WIDTHS = [320, 390, 768, 1024, 1440, 1920];
for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/en", "/es", "/zh-CN", "/es/servicios/articulos-de-piel", "/en/visit", "/zh-CN/about", "/es/privacidad"]) {
      await page.goto(path);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(sw, `${path} @${width}`).toBeLessThanOrEqual(width);
    }
  });
}

test("reflows at 200% zoom equivalent (640px CSS width) without loss", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 450 });
  await page.goto("/es");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
  await expect(page.getByRole("link", { name: /Llamar al taller/ }).first()).toBeVisible();
});
