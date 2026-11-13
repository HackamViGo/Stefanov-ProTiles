---
kind: standard
id: 2026-11-04-remaining-marketing-routes
title: "Remaining marketing routes — implementation plan"
status: deprecated
created: 2026-11-04
updated: 2026-11-12
owner: human
related:
  - ../../../ARCHITECTURE.md
  - ../../../UI-LOGIC-DATA.md
  - ../../plan/product-backlog.md
---

# Remaining marketing routes — implementation plan

> **Deprecated (2026-11-12):** Pre–`src/logic` / pre-calculator-live snapshot. Do not use paths under `src/site/` or calculator “404 removed” rows. See `ARCHITECTURE.md`, ADR-0003, and `docs/plan/product-backlog.md`.

> **Superseded in part (2026-11-07):** Calculator route and stack were removed; treat `/calculator` tasks as cancelled. Other routes in this plan may still apply.

> **For agentic workers:** Use superpowers:subagent-driven-development or executing-plans for task-by-task delivery. Steps use checkbox syntax for tracking.

**Goal:** Finish public marketing routes with **UI | Data | Logic** enforced by `project.config.json` and dependency-cruiser.

**Architecture:** Copy and catalog rows live in `content/*.json`. Pricing and inquiry processing live in `src/site/*`. Each `page.tsx` (≤60 lines) calls one `load*Page()` and renders a template or organisms. No duplicate TS content under `src/app/`.

**Shared chrome:** `SiteHeader` + `<main id="main">` + `SiteFooter` once in `layout.tsx`. **`PageHero`** on inner routes; full-bleed **`Hero`** on home only. Chrome copy from `loadSiteChrome()`; active nav via `usePathname()` in the header.

**Tech stack:** Next.js App Router, `src/theme/site/`, JSON under `content/`, Logic under `src/site/`, `readContentJson` + parsers, `pnpm run lint:gate` / `pnpm lint`.

## Progress snapshot (2026-11-06)

| Phase / track                   | Status      | Notes                                                                                                                                                                              |
| ------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** Chrome + PageHero         | Mostly done | `loadSiteChrome` → `src/site/chrome/`; layout shell; `SiteHeader` + `usePathname`; home template without chrome; `PageHero` at `organisms/shared/`; `.page-hero` in `sections.css` |
| **1** Marketing pages           | **Done**    | `/services`, `/projects`, `/about-us`, `/privacy-policy` + loaders; heroes in `page-hero.json`                                                                                     |
| **2** Price list                | **Done**    | `content/list-of-prices.json`; `pricing-page.json`; pricing logic + UI                                                                                                             |
| **3** Contacts + inquiry        | **Done**    | `contacts.json`, `src/site/inquiry/*`, form UI, `api/inquiry/route.ts` — no `inquiry-url.ts` handoff yet                                                                           |
| **4** Calculator                | **Removed** | Feature dropped; `/calculator` returns 404                                                                                                                                         |
| **5** Cross-cutting             | Open        | No `src/site/seo/`; `/design` partial; TREE/DESIGN-SYSTEM sync partial                                                                                                             |
| **Content localize** (parallel) | **Done**    | `pnpm audit:localize` + `pnpm test:audit` green; shell in `site-meta.json` + `chrome-ui.json`                                                                                      |

Canonical names: `list-of-prices.json`, `pricing-page.json`, `loadSiteChrome` under `src/site/chrome/`.

## Global constraints

- Project files in **English**; user-facing copy in **Bulgarian** in JSON.
- Routes from `project.config.json` (`/services`, `/price-list`, …).
- Pages import templates/theme/logic — not `content/` modules.
- Logic reads Data only via `readContentJson` in `src/site/shared/`.
- UI below page does not import Logic or read Data.

## Route status

| Route             | Role                              | Status             |
| ----------------- | --------------------------------- | ------------------ |
| `/`               | Marketing sections                | **Done**           |
| `/services`       | PageHero + services grid          | **Done**           |
| `/projects`       | PageHero + empty note             | **Done**           |
| `/price-list`     | PageHero + catalog + CTAs         | **Done**           |
| `/about-us`       | PageHero + articles               | **Done**           |
| `/contacts`       | PageHero + contact + inquiry form | **Done**           |
| `/privacy-policy` | Legal copy                        | **Done**           |
| `/design`         | Dev previews only                 | **Partial** (home) |

## Open work (summary)

- **Phase 5:** optional `src/site/seo/`; `/design` subroutes; doc/config sync.
- Register chrome/PageHero in `UI-LOGIC-DATA.md` and TSDoc backlinks where still missing.

## Testing checklist

- [x] `pnpm run check` green on branch (2026-11-06).
- [x] `pnpm audit:localize` + `pnpm test:audit` green.
- [ ] `pnpm cruise` before merge if depcruise config changed.
- [ ] Visual spot-check per route in scope.
- [x] No user copy duplicated in TS under `src/app/`.

## Risk notes

| Risk              | Mitigation                                    |
| ----------------- | --------------------------------------------- |
| Page >60 lines    | Templates + single loader return type         |
| Duplicate mappers | Shared marketing helpers (e.g. service items) |

## Recommended order

Phase 0 → 1 → 2 → 3 → 5 (calculator track removed).

## Out of scope

- Merge Logic into `page.tsx`.
- Change route slugs without updating `project.config.json`.
- Push to remote unless asked.
