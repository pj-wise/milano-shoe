# Implementation summary (2026-12-17)

**Built:** Next.js 16.5 App Router site, statically generated in English, Spanish and Simplified Chinese (39 routes), based on the implementation brief and the Treasure Tech "Brand Identity & Digital Design Guidelines" concept PDF.

## Routes (per locale; localized slugs for es)
Home · Services · 3 service pages (Shoes & boots, Leather goods, Luggage & zippers) · Craft (about) · Visit · Privacy · Offline · localized 404. `/` negotiates the locale from the cookie, then Accept-Language, then English.

## Highlights
- Home has every brief section. The before/after gallery is built but hidden until consented pairs exist.
- "What needs attention?" selector suggests questions to ask. It doesn't diagnose, quote or promise.
- Hours show as "Call to confirm today's hours" until the owner confirms them (hours are typed config with a verification date).
- Proposed logo, icons and per-locale share images are generated from original vector art. The lettering is outlined, so it doesn't depend on fonts.
- PWA: per-locale manifests, standard and maskable icons, Serwist service worker (pages fetched network-first, localized offline fallback, only the app shell precached, a non-blocking update prompt).
- SEO: each page is its own canonical, with hreflang and x-default, a localized sitemap and per-locale Open Graph images. JSON-LD covers LocalBusiness (exact address and phone only), Service (corroborated scope only) and BreadcrumbList. Preview builds are noindex.
- Security: CSP, HSTS in production, Referrer-Policy, Permissions-Policy, nosniff, frame-ancestors none. No third-party scripts. Analytics are off.

## Test results (local, Node 25.8, Windows)
- ESLint: clean. `tsc --noEmit` (strict): clean.
- Vitest: 81/81 (token parity, message key and placeholder parity, unsupported-claim scan, NAP, hours, services, selector, JSON-LD, env, analytics sanitizing).
- Production build: OK (39 static routes, 31 precache entries ≈ 1.25 MB).
- Playwright (Chromium, desktop 1440 + Pixel 7): 138/138. Covers every locale route and its metadata, redirects, language switching and its cookie, keyboard, mobile menu focus trap, selector, no-JS, overflow at 320/390/768/1024/1440/1920, 200% reflow, reduced motion, forced colors, 44px targets, axe (WCAG 2.2 AA tags) on 24 pages, sitemap/robots/JSON-LD, links and images, security headers, offline navigation via the service worker, and manifests.

## Not done / not measured
- Firefox/WebKit e2e and real-device install tests were not run. Only Chromium was tested.
- No Lighthouse or Core Web Vitals numbers yet, lab or field. Measure on the deployed URL.
- No manual screen-reader pass yet (axe only). Accessibility compliance is **not** claimed.
- The photo inquiry form is intentionally not implemented (OFF until the owner confirms the recipient, provider and privacy terms). React Hook Form is therefore not installed.
- The 280ms route transition uses cross-document View Transitions CSS only, so client-side navigations aren't animated.
- Spanish and Chinese copy still needs native review. Sources were taken from the brief and not re-fetched.
