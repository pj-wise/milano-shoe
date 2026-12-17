import { expect, test } from "@playwright/test";
import { ALL_PAGES, LOCALES, PAGES } from "./pages";

const LANG = { en: "en-US", es: "es-US", "zh-CN": "zh-CN" } as const;

for (const locale of LOCALES) {
  for (const path of PAGES[locale]) {
    test(`${path} renders with one h1, lang, metadata and hreflang`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", LANG[locale]);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toHaveCount(1);
      expect(await page.title()).toContain("Milano");
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toMatch(new RegExp(`${path.replace(/[/-]/g, "\\$&")}$`));
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/); // preview stage
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`og-${locale}\\.png`));
      for (const s of await page.locator('script[type="application/ld+json"]').allTextContents()) expect(() => JSON.parse(s)).not.toThrow();
    });
  }
}

test("root redirects by Accept-Language, then cookie", async ({ request }) => {
  const go = async (headers: Record<string, string>) =>
    (await request.get("/", { headers, maxRedirects: 0 })).headers()["location"];
  expect(await go({ "accept-language": "es-MX,es;q=0.9" })).toMatch(/\/es$/);
  expect(await go({ "accept-language": "zh-CN,zh;q=0.9" })).toMatch(/\/zh-CN$/);
  expect(await go({ "accept-language": "fr-FR" })).toMatch(/\/en$/);
  expect(await go({ "accept-language": "es", cookie: "NEXT_LOCALE=zh-CN" })).toMatch(/\/zh-CN$/);
});

test("unknown paths return a localized 404", async ({ page }) => {
  const res = await page.goto("/es/no-existe");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("No encontramos esa página.");
});

test("sitemap lists every localized page; robots blocks preview", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of ALL_PAGES) expect(xml).toContain(`${p}</loc>`);
  expect(xml).toContain('hreflang="x-default"');
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \//);
});

test("JSON-LD: LocalBusiness exact NAP, no hours/ratings; Service only for corroborated scope", async ({ page }) => {
  await page.goto("/en/services/shoes-and-boots");
  const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s));
  const services = blocks.flat().filter((b) => b["@type"] === "Service");
  expect(services.map((s) => s.name)).toEqual(["Shoe repair"]);
  await page.goto("/en");
  const lb = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
  expect(lb).toMatchObject({ "@type": "LocalBusiness", telephone: "+16264499905", address: { streetAddress: "728 E Green St", postalCode: "91101" } });
  for (const k of ["openingHoursSpecification", "aggregateRating", "geo", "priceRange", "review"]) expect(lb).not.toHaveProperty(k);
  await page.goto("/en/services/leather-goods");
  const leather = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s)).flat();
  expect(leather.some((b) => b["@type"] === "Service")).toBe(false);
});

test("internal links resolve and images load on every page", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ALL_PAGES) {
    await page.goto(path);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    for (const h of hrefs) {
      expect(h, `placeholder link on ${path}`).not.toMatch(/^#$|^$|javascript:|example\.(com|invalid)/);
      if (h.startsWith("/") && !seen.has(h)) {
        seen.add(h);
        expect((await request.get(h)).status(), h).toBe(200);
      }
    }
    const broken = await page.locator("img").evaluateAll((imgs) => imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).length);
    expect(broken).toBe(0);
  }
  for (const asset of ["/en/manifest.webmanifest", "/icons/icon-192.png", "/icons/maskable-512.png", "/apple-icon.png", "/icon.svg", "/favicon.ico", "/images/og-en.png", "/images/og-es.png", "/images/og-zh-CN.png", "/serwist/sw.js"])
    expect((await request.get(asset)).status(), asset).toBe(200);
});

test("contact links are real tel: and directions URLs", async ({ page }) => {
  await page.goto("/en");
  const tels = await page.locator('a[href^="tel:"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  expect(tels).toEqual(["tel:+16264499905"]);
  const dirs = await page.locator('a[href*="google.com/maps"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  expect(dirs).toEqual(["https://www.google.com/maps/dir/?api=1&destination=728%20E%20Green%20St%2C%20Pasadena%2C%20CA%2091101"]);
  for (const a of await page.locator('a[target="_blank"]').all()) await expect(a).toHaveAttribute("rel", /noopener/);
  await expect(page.getByText("Call to confirm today's hours").first()).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("security headers are set", async ({ request }) => {
  const h = (await request.get("/en")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
});
