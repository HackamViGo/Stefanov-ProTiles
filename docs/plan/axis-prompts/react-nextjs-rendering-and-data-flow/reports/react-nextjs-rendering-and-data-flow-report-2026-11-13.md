---
kind: index
id: react-nextjs-rendering-and-data-flow-report-2026-11-13
title: "React and Next.js rendering and data flow — audit report"
status: active
created: 2026-11-13
updated: 2026-11-13
owner: agent
applies_to:
  [
    "src/app/",
    "src/logic/",
    "src/ui/",
    "next.config.ts",
    "playwright.config.ts",
    "tests/e2e/",
    "tests/gates/",
  ]
---

## React and Next.js rendering and data flow — 2026-11-13

Parent agent: Phases 0–6 axis audit. Parallel audit slices (S1–S7); fixes in
working tree (no commit). Parent verified after `pnpm run check` (2026-11-13).

## Executive summary

The public marketing surface is overwhelmingly **static/SSG**; only
**`/calculator`** (query-driven category) and **`POST /api/inquiry`** opt into
**dynamic** rendering. This run hardened **content FS resolution**, **branded
global 404**, **invalid calculator `?category=` redirects**, **CSP alignment
with theme boot**, **client-boundary gates**, **Playwright isolation from
`next dev`**, and **theme hydration smoke**. Remaining work is mostly **product
choice**: full calculator mid-flow URL sync, optional RSC split of site chrome,
and **project deep links** when AVIF assets are missing on clone.

## Production rendering map (from `next build`)

| Route                                                                                            | Mode      | Notes                                                   |
| ------------------------------------------------------------------------------------------------ | --------- | ------------------------------------------------------- |
| `/` (rewrite → `/home`)                                                                          | ○ Static  | Canonical `/` via rewrite + `/home` → `/` redirect      |
| Marketing slugs (`about-us`, `contacts`, `price-list`, `privacy-policy`, `projects`, `services`) | ○ Static  | Loaders read `content/` at build time                   |
| `/projects/[slug]`, `/services/[slug]`                                                           | ● SSG     | `generateStaticParams` + `dynamicParams = false`        |
| `/calculator`                                                                                    | ƒ Dynamic | `searchParams.category`                                 |
| `/api/inquiry`                                                                                   | ƒ Dynamic | POST handler                                            |
| Global `not-found`                                                                               | ○ Static  | `src/app/not-found.tsx` + `content/site/not-found.json` |

## 1. Static versus dynamic rendering (S1)

| ID     | Severity | Summary                                                                 | Status                                                                              |
| ------ | -------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| S1-001 | Med      | `readContentJson` relied on cwd-relative paths inconsistent with guards | **Fixed** — `join(process.cwd(), "content", …)`                                     |
| S1-002 | Low      | No gate on accidental `searchParams` on marketing pages                 | **Fixed** — `renderingModesContract.test.ts`                                        |
| S1-003 | Info     | Calculator correctly sole `searchParams` consumer                       | **Verified**                                                                        |
| S1-004 | Low      | `dynamicParams = false` on detail routes                                | **Verified** — services + projects                                                  |
| S1-005 | Med      | Invalid `?category=` on calculator                                      | **Fixed** — `sanitizeCalculatorCategory` + `redirect`                               |
| S1-006 | Low      | Legacy `/calculator/{branch}` paths                                     | **Verified** — redirects in `next.config.ts` + `calculatorRedirectContract.test.ts` |
| S1-007 | Info     | `/api/inquiry` dynamic by design                                        | **Verified**                                                                        |
| S1-008 | Med      | Project SSG depends on AVIF under `public/media`                        | **Escalation** — fresh clone without assets may fail build or omit slugs            |

**Guards:** `tests/gates/renderingModesContract.test.ts`,
`tests/logic/calculator/sanitizeCalculatorCategory.test.ts`.

## 2. Client component boundaries (S2)

| ID     | Severity | Summary                                                                 | Status                                                            |
| ------ | -------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------- |
| S2-001 | Med      | `SiteHeader` client island wraps all routes                             | **Escalation** — split RSC shell vs client menu (larger refactor) |
| S2-002 | Low      | `Testimonials` had unnecessary `"use client"`                           | **Fixed** — server component                                      |
| S2-003 | Low      | Page templates must stay server-only                                    | **Fixed** — `clientBoundaryContract.test.ts`                      |
| S2-004 | Info     | Calculator/projects/contact interactivity isolated in hooks + organisms | **Verified** — intentional client bundles                         |

**Guards:** `tests/gates/clientBoundaryContract.test.ts`.

## 3. Theme initialization and hydration (S3)

| ID     | Severity | Summary                                                   | Status                                                           |
| ------ | -------- | --------------------------------------------------------- | ---------------------------------------------------------------- |
| S3-001 | High     | CSP hash drift on `themeBootScript`                       | **Fixed** — hash in `next.config.ts`                             |
| S3-002 | Med      | Theme choice sync across header instances                 | **Fixed** — `subscribeThemeChoiceStore` + `useSyncExternalStore` |
| S3-003 | Low      | Light tokens on `:root` for pre-paint boot                | **Fixed** — `themes.css`                                         |
| S3-004 | Info     | `suppressHydrationWarning` on `<html>` + boot script only | **Verified** — narrow use                                        |
| S3-005 | Low      | No automated hydration smoke                              | **Fixed** — `tests/e2e/theme-hydration.spec.ts`                  |

**Guards:** `tests/gates/themeBootScriptCspContract.test.ts`, theme E2E.

## 4. URL-synchronized state — calculator and projects (S4)

| ID     | Severity | Summary                                                    | Status                                                      |
| ------ | -------- | ---------------------------------------------------------- | ----------------------------------------------------------- |
| S4-001 | Med      | Calculator mid-flow steps not fully reflected in URL       | **Escalation** — product/UX decision (shareable deep links) |
| S4-002 | Med      | Back-button parity for multi-step calculator               | **Escalation** — pairs with S4-001                          |
| S4-003 | Low      | Invalid category query sanitised server-side               | **Fixed** — redirect to hub                                 |
| S4-004 | Info     | Projects gallery uses client hooks for accordion/lightbox  | **Verified** — `useProjectGalleryRoute` etc.                |
| S4-005 | Low      | Legacy calculator paths permanent redirect to `?category=` | **Verified**                                                |

## 5. Heavy client components and animation (S5)

| ID     | Severity | Summary                                                 | Status                                                         |
| ------ | -------- | ------------------------------------------------------- | -------------------------------------------------------------- |
| S5-001 | Info     | Projects gallery workspace is the largest client island | **Verified** — scoped to `/projects`                           |
| S5-002 | Info     | Calculator workspace + `PromptDialog` client-only       | **Verified**                                                   |
| S5-003 | Low      | No per-route bundle budget gate                         | **Open** — acceptable for current site size; monitor on growth |

## 6. Error, loading, and not-found (S6)

| ID     | Severity | Summary                                                 | Status                                                                 |
| ------ | -------- | ------------------------------------------------------- | ---------------------------------------------------------------------- |
| S6-001 | High     | No branded global 404                                   | **Fixed** — `not-found.tsx`, Data, logic, template                     |
| S6-002 | Med      | Unknown service/project slugs                           | **Verified** — 404 in production (`dynamicParams = false`)             |
| S6-003 | Low      | No `loading.tsx` / `error.tsx` segments                 | **Accepted** — static marketing routes; global 404 covers unknown URLs |
| S6-004 | Low      | E2E for branded 404 + `/home` redirect                  | **Fixed** — `core-smoke.spec.ts`                                       |
| S6-005 | Med      | `notFound()` wiring via `home/actions.ts` for depcruise | **Verified** — `loadNotFoundPageAction`                                |

**Tests:** `tests/logic/site/parseNotFoundPage.test.ts`,
`loadNotFoundPage.test.ts`, E2E not-found cases.

## 7. Home route aliasing (S7)

| ID     | Severity | Summary                                        | Status                                       |
| ------ | -------- | ---------------------------------------------- | -------------------------------------------- |
| S7-001 | Med      | `/` rewrite and `/home` redirect must not loop | **Verified** — `homeRewriteContract.test.ts` |
| S7-002 | Low      | E2E permanent redirect `/home` → `/`           | **Fixed**                                    |

## 8. Dev versus production parity (cross-cutting)

| ID          | Severity | Summary                                                                                        | Status                                                                                         |
| ----------- | -------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| RND-E2E-001 | Med      | Playwright reused `next dev` on port 3000 → false 500 on unknown SSG slugs (`NoFallbackError`) | **Fixed** — default port **3099**; `reuseExistingServer` only with `PLAYWRIGHT_REUSE_SERVER=1` |
| RND-DEV-001 | Low      | Unknown `[slug]` under `dynamicParams = false` returns **500 in dev**, **404 in prod**         | **Documented** — rely on production E2E for slug 404                                           |

## Escalations

| ID              | Options                                                                                                     | Recommendation                                               |
| --------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| S1-008          | (A) Commit required AVIF assets / (B) soften SSG to skip missing media / (C) document owner-only media sync | **(A)** — keep build truthful; document in runbook           |
| S2-001          | (A) Split `SiteHeader` into RSC + client menu / (B) keep current single client header                       | **(A)** when touching chrome again — not required for launch |
| S4-001 / S4-002 | (A) Full URL state for calculator steps / (B) category-only query (current)                                 | **(B)** until owner wants shareable mid-flow links           |

## Regression protection added this run

| Guard                                | Purpose                                                 |
| ------------------------------------ | ------------------------------------------------------- |
| `renderingModesContract.test.ts`     | Sole `searchParams` on `/calculator`                    |
| `clientBoundaryContract.test.ts`     | Templates + testimonials stay server                    |
| `themeBootScriptCspContract.test.ts` | CSP hash ↔ boot script                                  |
| `calculatorRedirectContract.test.ts` | Legacy branch paths                                     |
| `homeRewriteContract.test.ts`        | `/` ↔ `/home`                                           |
| `tests/e2e/core-smoke.spec.ts`       | 404, redirect, journeys                                 |
| `tests/e2e/theme-hydration.spec.ts`  | Light/dark boot without hydration console errors        |
| `playwright.config.ts`               | Production server on **3099**, no accidental dev attach |

## Verification log (parent)

| Phase                      | Result                                                 |
| -------------------------- | ------------------------------------------------------ |
| Phase 4 — code inspection  | All **Fixed** / **Verified** rows spot-checked in tree |
| Phase 5 — `pnpm run check` | **Pass** (lint, tsc, gates, build, 9× E2E)             |
| Phase 6 — report           | This file                                              |

## Out of scope observations

- Inquiry API validation and CSP header details — covered in security axis
  report.
- SEO metadata/canonical tags — SEO axis.
- Calculator estimate tamper policy — security + owner policy.

## Final status summary

- **Fixed and verified:** S1-001, S1-002, S1-005, S1-006; S2-002, S2-003;
  S3-001–S3-005; S4-003, S4-005; S6-001, S6-004, S6-005; S7-001, S7-002;
  RND-E2E-001.
- **Verified unchanged:** S1-003, S1-004, S1-007; S2-004; S3-004; S4-004;
  S5-001, S5-002; S6-002; S6-003 (accepted).
- **Open / monitor:** S5-003 (bundle budgets).
- **Escalation (owner):** S1-008, S2-001, S4-001, S4-002.
- **Documented dev quirk:** RND-DEV-001.
