---
kind: standard
id: 2026-11-04-remaining-marketing-routes
title: "Remaining marketing routes — implementation plan"
status: draft
created: 2026-11-04
updated: 2026-11-06
owner: human
related:
  - ../../../ARCHITECTURE.md
  - ../../../UI-LOGIC-DATA.md
  - ../../plan/checklist.md
---

# Remaining marketing routes — implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development or executing-plans for task-by-task delivery. Steps use checkbox syntax for tracking.

**Goal:** Finish public marketing routes with **UI | Data | Logic** enforced by `project.config.json` and dependency-cruiser.

**Architecture:** Copy and catalog rows live in `content/*.json`. Pricing, calculator flow, and inquiry processing live in `src/site/*`. Each `page.tsx` (≤60 lines) calls one `load*Page()` (or mounts a client shell + hook) and renders a template or organisms. No duplicate TS content under `src/app/`.

**Shared chrome:** `SiteHeader` + `<main id="main">` + `SiteFooter` once in `layout.tsx`. **`PageHero`** on inner routes; full-bleed **`Hero`** on home only. Chrome copy from `loadSiteChrome()`; active nav via `usePathname()` in the header.

**Tech stack:** Next.js App Router, `src/theme/site/`, JSON under `content/`, Logic under `src/site/`, `readContentJson` + parsers, `pnpm run lint:gate` / `pnpm lint`.

## Progress snapshot (2026-11-06)

| Phase / track                   | Status      | Notes                                                                                                                                                                              |
| ------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** Chrome + PageHero         | Mostly done | `loadSiteChrome` → `src/site/chrome/`; layout shell; `SiteHeader` + `usePathname`; home template without chrome; `PageHero` at `organisms/shared/`; `.page-hero` in `sections.css` |
| **1** Marketing pages           | **Done**    | `/services`, `/projects`, `/about-us`, `/privacy-policy` + loaders; heroes in `page-hero.json`                                                                                     |
| **2** Price list                | **Done**    | `content/list-of-prices.json`; `pricing-page.json`; pricing logic + UI                                                                                                             |
| **3** Contacts + inquiry        | **Done**    | `contacts.json`, `src/site/inquiry/*`, form UI, `api/inquiry/route.ts` — no `inquiry-url.ts` handoff yet                                                                           |
| **4** Calculator                | **Partial** | Bathroom only; other categories + inquiry link **open**                                                                                                                            |
| **5** Cross-cutting             | Open        | No `src/site/seo/`; `/design` partial; TREE/DESIGN-SYSTEM sync partial                                                                                                             |
| **Content localize** (parallel) | **Done**    | `pnpm audit:localize` + `pnpm test:audit` green; shell in `site-meta.json` + `chrome-ui.json`                                                                                      |

Canonical names: `list-of-prices.json`, `pricing-page.json`, `loadSiteChrome` under `src/site/chrome/`.

## Global constraints

- Project files in **English**; user-facing copy in **Bulgarian** in JSON.
- Routes from `project.config.json` (`/services`, `/price-list`, `/calculator`, …).
- Pages import templates/theme/logic — not `content/` modules.
- Logic reads Data only via `readContentJson` in `src/site/shared/`.
- UI below page does not import Logic or read Data.

## Route status

| Route             | Role                              | Status                 |
| ----------------- | --------------------------------- | ---------------------- |
| `/`               | Marketing sections                | **Done**               |
| `/services`       | PageHero + services grid          | **Done**               |
| `/projects`       | PageHero + empty note             | **Done**               |
| `/price-list`     | PageHero + catalog + CTAs         | **Done**               |
| `/about-us`       | PageHero + articles               | **Done**               |
| `/contacts`       | PageHero + contact + inquiry form | **Done**               |
| `/calculator`     | PageHero + client workspace       | **Partial** (bathroom) |
| `/privacy-policy` | Legal copy                        | **Done**               |
| `/design`         | Dev previews only                 | **Partial** (home)     |

## Open work (summary)

- **Phase 4:** `interior`, `exterior`, `staircase` JSON; individual/pricing estimates; inquiry URL handoff.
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
| Calculator size   | One category at a time; Logic before UI       |
| Page >60 lines    | Templates + single loader return type         |
| Duplicate mappers | Shared marketing helpers (e.g. service items) |

## Recommended order

Phase 0 → 1 → 2 → 3 → 4 (bathroom MVP first) → 5.

## Out of scope

- Merge Logic into `page.tsx`.
- Change route slugs without updating `project.config.json`.
- Push to remote unless asked.
