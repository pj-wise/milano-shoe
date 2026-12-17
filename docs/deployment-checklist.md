# Deployment checklist (Vercel or compatible Next.js hosting)

**Do not deploy publicly without the owner's authorization.** A password-protected preview is fine.

1. Owner checklist items for domain, content and translations signed off (`docs/owner-verification-checklist.md`).
2. Environment (Production): `NEXT_PUBLIC_SITE_URL=https://<confirmed-domain>`, `NEXT_PUBLIC_SITE_STAGE=production`, `NEXT_PUBLIC_ANALYTICS_ENABLED=false` (unless approved). Preview environments: leave stage = `preview`.
3. Build: `npm ci && npm run check` (lint, typecheck, unit, build). Then `npm run test:e2e` against the build.
4. Host settings: Node ≥ 20.9; framework preset Next.js; HTTPS enforced (HSTS header is sent in production builds).
5. Verify on the deployed URL:
   - `/` redirects by language; `/en`, `/es`, `/zh-CN` load; `/robots.txt` allows crawling only in production; `/sitemap.xml` lists localized URLs with the real domain.
   - Canonical/hreflang use the real domain; no `localhost` anywhere in page source.
   - `tel:` and Google Maps links work on a phone.
   - Install prompt available (Chrome) and offline page shows when offline.
   - Security headers present (CSP, HSTS, Referrer-Policy, Permissions-Policy).
6. Run Lighthouse/PageSpeed on the deployed URL for lab data; monitor field Core Web Vitals (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75) once traffic exists.
7. Manual accessibility pass: screen reader (VoiceOver iOS, NVDA), 200% zoom, keyboard-only, Windows High Contrast.
8. Google Search Console + Business Profile linking (see owner checklist).
