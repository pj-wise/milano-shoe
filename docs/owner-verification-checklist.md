# Owner verification checklist (before any public launch)

Record the date and who confirmed each item. Update the referenced file, then rerun `npm run check`.

## Business facts
- [ ] **Services in scope** — confirm/deny each: shoe repair, boots, dyeing, handbags, briefcases, leather & suede alterations, luggage, zipper repair; also proposed soles & heels, conditioning & polishing. → set `ownerConfirmed` / `published` in `lib/business/services.ts`; approve wording in `messages/*.json`.
- [ ] **Hours** — full weekly schedule. → `lib/business/hours.ts` `confirmed` with `verifiedOn` + `verifiedBy`. (Enables hours table and JSON-LD `openingHoursSpecification`.)
- [ ] **Process** (bring in → discuss → pickup) — confirm wording in `process.*`.
- [ ] Name spelling preferred: "Milano Shoe Repair Service" vs "Milano Shoe Service".
- [ ] Phone (626) 449-9905 still correct; any business email to publish (none shown now).

## Brand & content
- [ ] **Logo** — proposed M monogram + wordmark is a concept. Request existing artwork before replacing signage. Approve or supply original.
- [ ] Tagline and all marketing copy ("Beautiful things deserve a second life.", etc.).
- [ ] **Imagery** — supply/approve workshop photography (with releases). Before/after pairs only with customer consent (`lib/business/gallery.ts`).
- [ ] **Translations** — native review of Spanish (`messages/es.json`) and Simplified Chinese (`messages/zh-CN.json`).

## Platform
- [ ] **Domain** — confirm and set `NEXT_PUBLIC_SITE_URL`; then `NEXT_PUBLIC_SITE_STAGE=production`.
- [ ] **Inquiry recipient & workflow** — only if the owner wants online photo inquiries (currently off and not built): recipient, provider, storage, retention, privacy terms.
- [ ] **Privacy & analytics** — confirm "no analytics" or approve a provider + consent UI; update `/privacy`.
- [ ] Remove the footer "proposed concept" note (automatic when stage = production).

## Google Business Profile & NAP consistency
- [ ] Owner claims/verifies the Google Business Profile for 728 E Green St.
- [ ] GBP name, address, phone exactly match the site (`lib/business/facts.ts`).
- [ ] GBP website field → confirmed domain (`/en` or root).
- [ ] GBP hours = owner-confirmed hours; categories reflect confirmed services only.
- [ ] Correct conflicting hours on Pasadena Business Directory, Cobbler Shoe Repair, Yellow Pages, MerchantCircle and Yelp (owner-managed listing).
- [ ] After launch: submit `/sitemap.xml` in Google Search Console; validate JSON-LD in Rich Results Test.
