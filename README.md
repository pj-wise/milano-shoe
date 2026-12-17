# Milano Shoe Repair Service — proposed digital flagship

Trilingual (English / Español / 简体中文), installable, statically generated website concept for Milano Shoe Repair Service, 728 E Green St, Pasadena, CA 91101. **Not deployed.** Identity, copy and translations await owner approval — see `docs/owner-verification-checklist.md`.

## Setup
Requires Node ≥ 20.9 (tested on Node 25.8; Vitest 5 officially lists 22/24/26).
```bash
npm ci
cp .env.example .env.local   # optional; defaults to preview (noindex)
npm run dev                  # http://localhost:3000 → redirects to /en, /es or /zh-CN
```

## Quality gates
```bash
npm run lint && npm run typecheck && npm test   # ESLint, tsc --strict, Vitest
npm run build                                   # production build (also bundles the service worker)
npx playwright install chromium                 # once
npm run test:e2e                                # Playwright: routes, i18n, keyboard, mobile menu, selector, no-JS,
                                                # overflow 320–1920, reduced motion, forced colors, axe, sitemap/JSON-LD, offline PWA
```

## Environment
| Variable | Default | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | unset | Canonical origin. Required for production stage. Never guessed. |
| `NEXT_PUBLIC_SITE_STAGE` | `preview` | `preview` = `noindex` + `Disallow: /`. Set `production` only after domain and content approval. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | `false` | Hook-point only; needs provider, consent UI and privacy-page update. |
| `INQUIRY_ENABLED` | `false` | Photo inquiry is not implemented. |

## Deploy (Vercel or any Next.js host)
See `docs/deployment-checklist.md`. Do not deploy publicly without the owner's authorization.

## Brand assets
`npm run icons` regenerates everything in `public/brand`, `public/icons`, `public/images/og-*.png`, `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico` from `components/brand/art-paths.json` + OFL font subsets (lettering is outlined to paths). Inventory: `docs/asset-manifest.json`.

## Docs
- `CLAUDE.md` — architecture, commands, factual constraints
- `design-tokens.json` — canonical tokens
- `docs/source-manifest.md` — research sources for every business fact
- `docs/asset-manifest.json` — every image/icon with source, license, alt and approval flag
- `docs/owner-verification-checklist.md` — what the owner must confirm before launch (incl. Google Business Profile / NAP)
- `docs/deployment-checklist.md`
- `docs/implementation-summary.md`
