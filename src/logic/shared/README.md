# logic/shared/

- **Purpose:** logic infrastructure and loaders used by two or more routes (but
  not all): content reading, pricing catalog, safe hrefs, gallery image listing.
- **Key files:** `readContentJson.ts` (the only module that reads `content/`
  files), `loadPricingCatalog.ts`, `parsePricingCatalog.ts`,
  `assertSafeSiteHref.ts`, `listProjectGalleryImages.ts`.
- **Trap:** code used by every route belongs in `../site/`; code used by one
  route belongs in `../<slug>/`.
- **Trap:** this is not the UI `shared/` folder; no React or UI imports.
- **Incident:** jscpd assertRecord clones in shared parsers → use
  `contracts/shared/assertJsonRecord` (kb:874bef01-9baf-4f7b-8986-8be1b88a1b0d)
- **Tests:** `pnpm exec vitest run tests/logic/shared`.
