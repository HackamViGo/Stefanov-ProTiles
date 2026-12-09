# app/

- **Purpose:** Next.js routes only. Each `page.tsx` calls one loader from
  `src/logic` and passes the result to one template. Nothing else.
- **Key files:** `layout.tsx` (shell only), `page.tsx` (serves `/`),
  `home/actions.ts` (server actions for not-found), `api/inquiry/route.ts`
  (thin handler → `src/logic/contacts`), `not-found.tsx`.
- **Trap:** `/home` permanently redirects to `/` in `next.config.ts`; routes
  must not link to `/home` for RSC prefetch.
- **Trap:** new route = `app/x/page.tsx` + `XPageTemplate` + `loadXPage` +
  `content/x/*.json`; detail routes use `[slug]` under their slug.
- **Trap:** CSP is a per-request nonce set in `src/proxy.ts`; inline scripts
  need the nonce (see ARCHITECTURE.md Rendering and CSP).
- **Tests:** `pnpm run lint:cruise`, `pnpm run test:e2e` (needs `pnpm run build`;
  CI via `check:ci`).
