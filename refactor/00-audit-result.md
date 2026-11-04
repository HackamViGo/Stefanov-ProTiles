# Phase 0 audit result

1. Next.js **16.4.2**; ESLint **10.13.0**; config is `eslint.config.mjs` (no `.eslintrc*`). No `@/` path alias in `tsconfig.json` — imports are relative. (`package.json:40`, `package.json:28`, `eslint.config.mjs:1`, `tsconfig.json`)

2. **NavLink** does not use `usePathname`. It receives `current: boolean` and styles from that prop. Pathname lives in `SiteHeader`. (`src/components/molecules/NavLink.tsx:13-21`, `src/components/organisms/SiteHeader.tsx:6,34`)

3. **InquiryForm** has `useState`, `fetch("/api/inquiry")`, and maps API `fieldErrors` to labels. It does **not** re-implement `processInquirySubmission` required-field rules; validation stays in Logic. (`InquiryForm.tsx:165-204`, `processInquiry.ts:18-38`)

4. **PriceCatalogSection** renders ready `priceLabel` strings; it does not format prices. (`PriceCatalogSection.tsx:13-16,62`)

5. **ThemeMenu** does not call `localStorage` directly; it uses `readThemeChoice` / `applyThemeChoice` from `theme/themeChoice.ts`. (`ThemeMenu.tsx:14-18,97,148`, `themeChoice.ts:16,32`)

6. Bulgarian text in `.tsx` / page metadata includes: `ContactDetails.tsx`, `PriceCatalogSection.tsx`, `SiteHeader.tsx`, `ThemeMenu.tsx`, `BrandLockup.tsx`, `SiteFooter.tsx`, and `title`/`description` in `src/app/**/page.tsx` + `layout.tsx`. Logic Bulgarian strings also exist under `src/site/pricing/` (not UI).

7. Components do not read files/env/JSON directly. Content IO is in `src/site/shared/readContentJson.ts` (used by loaders / layout).

8. Templates have no conditions, `.map()`, or `useState`. Organisms/molecules that do: `SiteHeader` (`usePathname`, `useState`, `.map`), `InquiryForm` (`useState`, `fetch`, `.map`), `ThemeMenu` (`useState`), plus list `.map` in many organisms/molecules.

9. `pnpm exec knip` reported no unused exports. No clear dead component modules found; PageBody organisms are used by templates (candidates for Phase 4 removal, not currently orphaned).
