# app/

- **Purpose:** Next.js routes only. Each `page.tsx` calls one loader from
  `src/logic` and passes the result to one template. Nothing else.
- **Key files:** `layout.tsx` (shell only), `home/page.tsx` (serves `/`),
  `api/inquiry/route.ts` (thin handler → `src/logic/contacts`), `not-found.tsx`.
- **Trap:** public `/` is `app/home`. Never add `app/page.tsx` (rewrite/redirect
  lives in `next.config.ts`).
- **Trap:** new route = `app/x/page.tsx` + `XPageTemplate` + `loadXPage` +
  `content/x/*.json`; detail routes use `[slug]` under their slug.
- **Trap:** CSP is a per-request nonce set in `src/proxy.ts`; inline scripts
  need the nonce (see ARCHITECTURE.md Rendering and CSP).
- **Tests:** `pnpm run check:app-routes`,
  `pnpm exec vitest run tests/gates/appRoutesContract.test.ts`,
  `pnpm run test:e2e` (needs build).
