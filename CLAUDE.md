# Milano Shoe Repair Service — proposed website

Next.js 16 App Router · React 19 · strict TypeScript · Tailwind v4 · next-intl 4 · Motion · Serwist (Turbopack) · Zod · Vitest · Playwright.
Status: **concept pending owner approval**. Identity, copy and translations are proposals.

## Commands
- `npm run dev` / `npm run build` / `npm start`
- `npm run lint` · `npm run typecheck` · `npm test` (Vitest) · `npm run test:e2e` (Playwright; run `npm run build` first; serves on :3417)
- `npm run icons` — regenerates logo SVGs, `components/brand/logo-paths.json`, icons, favicon and OG images (`scripts/generate-brand.mjs`, needs network for font subsets)

## Architecture
- `app/[locale]/…` all pages (statically generated for `en`, `es`, `zh-CN`). `proxy.ts` = next-intl locale negotiation (cookie → Accept-Language → en).
- Localized URLs: `lib/i18n/routing.ts` (`pathnames`); service slugs per locale in `lib/business/services.ts`. `lib/i18n/hrefs.ts` maps equivalent routes across locales.
- Business facts: `lib/business/facts.ts` (source + status + lastVerified for each), `hours.ts`, `services.ts`, `selector.ts`, `gallery.ts`.
- SEO: `lib/seo/metadata.ts` (canonical/hreflang/OG), `lib/seo/jsonld.ts`, `app/sitemap.ts`, `app/robots.ts`. Indexing only when `NEXT_PUBLIC_SITE_STAGE=production` and `NEXT_PUBLIC_SITE_URL` set (`lib/validation/env.ts`).
- PWA: `app/sw.ts` (bundled by `app/serwist/[path]/route.ts`), locale manifest `app/[locale]/manifest.webmanifest/route.ts`, offline page `app/[locale]/offline`.
- Tokens: `design-tokens.json` is canonical, mirrored in `app/globals.css` `@theme`; `tests/unit/tokens.test.ts` enforces parity.
- Client islands only: language switcher, nav links, mobile menu, repair selector, before/after, PWA update prompt, retry button.

## Factual constraints (do not violate)
- NAP: Milano Shoe Repair Service, 728 E Green St, Pasadena, CA 91101, US, +1 626-449-9905. No website/email assumed.
- Hours conflict across listings → `hours.confirmed = null` → UI says "Call to confirm today's hours"; JSON-LD omits hours. Only set after owner verification (with date).
- Never claim: Italian origin/materials, certification, brand affiliation, years in business, same-day, prices, turnaround, warranty, environmental benefit. `tests/unit/messages.test.ts` scans copy for these.
- Services: only `published` groups get pages; "listed" items must say "call to confirm". Service JSON-LD only for corroborated/owner-confirmed items. `care-finishing` is proposed and unpublished.
- No reviews/testimonials, no fake before/after, no shop photos until approved, no Yelp/competitor images, no map embed, no analytics (off; no provider; no consent UI yet).
- Photo inquiry form: OFF and **not implemented**. Do not add a form that "succeeds" without a real backend.
- All UI strings live in `messages/{en,es,zh-CN}.json` with identical keys (tested). es/zh-CN need native review before launch.
- Brand: brass text only on espresso, never on parchment. Buttons 48px, 2px radius, no pills. Targets ≥44px.
