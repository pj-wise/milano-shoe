import { expect, test } from "@playwright/test";

test("manifests are locale-aware and installable", async ({ request }) => {
  for (const l of ["en", "es", "zh-CN"]) {
    const m = await (await request.get(`/${l}/manifest.webmanifest`)).json();
    expect(m).toMatchObject({ start_url: `/${l}`, scope: "/", display: "standalone", theme_color: "#241B17", background_color: "#F5EFE4", short_name: "Milano" });
    const purposes = m.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes}:${i.purpose}`);
    expect(purposes).toEqual(expect.arrayContaining(["192x192:any", "512x512:any", "192x192:maskable", "512x512:maskable"]));
  }
});

test("service worker serves the localized offline page when the network is gone", async ({ page, context }) => {
  await page.goto("/es");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Let the SW take control and precache.
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 15_000 }).toBe(true);
  await page.waitForTimeout(500);

  await context.setOffline(true);
  // A page visited online is served from cache (network-first fallback).
  await page.goto("/es");
  await expect(page.locator("h1")).toHaveText("Las cosas bellas merecen una segunda vida.");
  // A page never visited falls back to the localized offline page.
  await page.goto("/es/privacidad");
  await expect(page.locator("h1")).toHaveText("No tiene conexión en este momento.");
  await expect(page.locator('a[href="tel:+16264499905"]').first()).toBeVisible();
  await expect(page.getByText("728 E Green St").first()).toBeVisible();
  await context.setOffline(false);
});

test("service worker precaches only the shell and never API routes", async ({ request }) => {
  const sw = await (await request.get("/serwist/sw.js")).text();
  const urls = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]!);
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((u) => u.startsWith("/api"))).toEqual([]);
  expect(urls.filter((u) => /\/images\/|\.woff2$/.test(u))).toEqual([]);
  expect(urls).toEqual(expect.arrayContaining(["/en/offline", "/es/offline", "/zh-CN/offline"]));
});
