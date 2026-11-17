---
kind: standard
id: csp-nonce-report-2026-11-14
title: "Strict CSP with nonces report"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: agent
---

## Strict CSP with nonces — report (2026-11-14)

**Status:** Completed and on `main` (`bae7272`…`f71515f`). Local DoD, registry
approve, and CI green. Optional leftover: live smoke after deploy.

## Incident evidence (before)

**Environment:** `next dev` `http://localhost:3000` (same CSP shape as
production headers).

**CSP:** `script-src 'self' 'unsafe-inline' 'sha256-eweF68…'` — hash disables
`'unsafe-inline'`.

**Playwright console:** 3× “Executing inline script violates…”, then
`InvariantError: … self.__next_r`. Theme menu did **not** open.

**Scratch proof (old CSP header only):** `.tmp/csp-old-scratch/server.mjs` → 3
`securitypolicyviolation` events; inline scripts refused. Same failure mode the
new e2e assertions target.

Evidence: `.tmp/csp-before-evidence/`.

## After (production `next start` :3099)

| Check                 | Result                                                                                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build route table     | Almost all routes `ƒ` dynamic; Proxy (Middleware) present. `/projects/[slug]` still marked `●` SSG in table but responses use `Cache-Control: private, no-store` + live CSP nonce; layout theme menu works on HTML responses. |
| CSP header            | `script-src 'self' 'nonce-…' 'strict-dynamic'` — **no** `'unsafe-inline'` in script-src; nonce differs per request                                                                                                            |
| Browser console home  | **0** errors / **0** CSP violations                                                                                                                                                                                           |
| Theme menu            | Opens; dark applies (`dataset.theme/choice === dark`)                                                                                                                                                                         |
| Mobile drawer (390px) | Opens and closes (Playwright e2e)                                                                                                                                                                                             |
| Calculator            | Category “Баня” advances to step 1; **0** console errors                                                                                                                                                                      |
| `services/bathroom`   | 200, 0 CSP violations, theme menu opens                                                                                                                                                                                       |

### Cost (measured)

|               | Before (dev :3000) | After (prod :3099)                                        |
| ------------- | ------------------ | --------------------------------------------------------- |
| `/` TTFB      | ~0.052 s           | ~0.007–0.009 s                                            |
| `/services`   | ~0.038 s           | ~0.006 s                                                  |
| `/calculator` | ~0.557 s           | ~0.019 s                                                  |
| Cache-Control | `no-store` (dev)   | `private, no-cache, no-store, max-age=0, must-revalidate` |

Apples-to-oranges (dev vs prod). Meaningful product cost: **marketing HTML is no
longer CDN-static** — every document is request-time with a fresh nonce
(owner-accepted).

## Design shipped

1. `src/proxy.ts` — 16 random bytes → base64 nonce; CSP + `x-nonce` on
   request/response; matcher skips `_next/static`, `_next/image`, `favicon.ico`,
   `robots.txt`, `sitemap.xml`, prefetches.
2. `src/logic/site/buildContentSecurityPolicy.ts` — pure builder + vitest.
3. `next.config.ts` — CSP/hash removed; other security headers kept.
4. `ThemeBootInlineScript` — `await headers()` → `nonce` attribute;
   `suppressHydrationWarning` kept.
5. ADR-0005 + SECURITY / ARCHITECTURE / testing / decisions / ADR-0003 related
   links.
6. E2E: `csp-nonce-routes.spec.ts`, `theme-and-mobile-hydration.spec.ts`,
   tightened `theme-hydration.spec.ts`.
7. Gate tests updated: security + rendering; removed
   `themeBootScriptCspContract.test.ts`.

## Out of scope observations

- Gate orchestration / husky / package scripts (037).
- Vercel dashboard / GitHub rulesets.
- Project gallery 404s when media missing on clone (pre-existing).

## Owner optional next steps

1. Deploy; open the live site; F12 Console — no “Executing inline script
   violates…”.
2. Smoke: theme button + mobile menu + calculator step.
