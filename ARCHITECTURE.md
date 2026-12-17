---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: active
created: 2026-11-04
updated: 2026-12-16
owner: human
related:
  - DESIGN-SYSTEM.md
  - GLOSSARY.md
  - GLOSSARY-MAP.md
  - project.config.json
  - .dependency-cruiser.cjs
  - docs/standards/contributing.md
  - docs/standards/naming.md
  - docs/standards/secrets.md
  - docs/standards/tsdoc.md
  - docs/INDEX.md
---

## Architecture

Layers, folder placement, and import boundaries for this repo. A page spec
(`docs/pages/<page>/rules.md`) says what a page does; this
file says where its code lives. On conflict, this file wins (see
[AGENTS.md](AGENTS.md), Sources of truth). Product terms:
[GLOSSARY.md](GLOSSARY.md) (`QuestionBoard`, `SummaryBoard`, `The Hook`). Code
symbols:
[GLOSSARY-MAP.md](GLOSSARY-MAP.md). Gates and custom checks:
[docs/reference/gates.md](docs/reference/gates.md).

## Columns

| Column        | Responsibility                             | Location                             |
| ------------- | ------------------------------------------ | ------------------------------------ |
| **UI**        | Layout, components, routes, theme CSS      | `src/app/`, `src/ui/`, `src/ui/CSS/` |
| **Logic**     | Read Data, validate                        | `src/logic/`                         |
| **Contracts** | View models, pure helpers, calculator math | `src/contracts/`                     |
| **Data**      | Copy, catalog rows                         | `content/`                           |

Logic does not import React, Next, or UI. Calculator math lives in
`src/contracts/calculator/` (SPEC §7, `C7-1`). UI below the page does not read
`content/` and does not import Logic (Contracts only). Enforcement:
`.dependency-cruiser.cjs` (paths aligned with `project.config.json`).

## Layer and import direction

- `C2-1` **Import direction:** an atom imports no component. A molecule imports
  atoms only. An organism imports molecules and atoms, never another organism. A
  template composes organisms. A page composes templates. An atom may be used
  directly by an organism. Gates: `template-composes-organisms` in
  [docs/reference/gates.md](docs/reference/gates.md) (template may also import
  molecules and atoms, never another template).
- `C2-2` **Layer direction:** Data (`content/`) → Logic (`src/logic`) → page →
  template → organism → molecule → atom. UI imports `src/contracts` only.

| Layer                       | May import                                                         | May not import                             |
| --------------------------- | ------------------------------------------------------------------ | ------------------------------------------ |
| Page (`page.tsx`, layout)   | templates, loaders from `src/logic`                                | atoms, molecules, organisms                |
| Logic (`src/logic`)         | `content/`, `fs`, other `src/logic/**`, types from `src/contracts` | React, components, hooks, theme, `src/app` |
| Data (`content/`)           | text, numbers, URLs                                                | logic, JSX                                 |
| Contracts (`src/contracts`) | types and pure helpers                                             | components, site, app, hooks, theme        |
| Hooks (`src/ui/hooks`)      | React behavior; types from `src/contracts`                         | `src/logic`, reading Data, network I/O     |

**Contracts** are pure: input in, result out, no React, no I/O. The single
exception is the **storage adapter** in
`src/contracts/calculator/persistence.ts`, which the hooks receive by injection
(`C2-4`).

**Hooks** are React only: state, events, effects, DOM. No math, no formatting,
no business rules, no `fetch`, no POST (`C2-3`).

Atomic UI levels and look: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## Folder tree

Not a live file list. Canonical routes/paths: `project.config.json` (route
registry is refreshed in tooling reset issue #68; do not treat deleted routes
as current).

| Path                        | Role                                        | SoT                               |
| --------------------------- | ------------------------------------------- | --------------------------------- |
| `content/`                  | Data — Bulgarian copy, numbers, URLs only   | this file + `project.config.json` |
| `src/`                      | Application source root                     | this file                         |
| `src/app/`                  | App Router pages and layouts                | this file                         |
| `src/logic/`                | Loaders, parsers; no React                  | this file                         |
| `src/contracts/`            | View models + pure helpers                  | this file                         |
| `src/contracts/calculator/` | 10 files (gate max 10) — **exists**         | SPEC.md §7, `C7-3`                |
| `src/contracts/pricing/`    | 6 shared price helper files — **exists**    | SPEC.md `C7-4`                    |
| `src/contracts/handoff/`    | `handoffPayload.ts` validators — **exists** | SPEC.md `C7-5`, `K1-2`            |
| `src/ui/`                   | Components, hooks, CSS                      | DESIGN-SYSTEM.md                  |
| `src/ui/hooks/`             | Client behavior only (`C2-3`)               | this file                         |
| `public/`                   | Product static assets                       | images guide                      |
| `scripts/`                  | Repo maintenance and gates                  | .claude/rules/scripts.md          |
| `docs/`                     | Documentation index                         | docs/INDEX.md                     |

Scratch images: only under `.tmp/`; delete when done; never commit. Details:
the media rules in docs/agent/start-here.md.

### Calculator hooks (exists)

Two **public** hooks only (`C3-11`, ADR-0012):
`src/ui/hooks/calculator/useQuestionBoard.ts` and `useSummaryBoard.ts`.
Internals live in the folders `questionBoard/` (17 files) and `summaryBoard/`
(3 files); `createCalculatorStorage.ts` wires the storage adapter. No third
public hook.

`useSummaryBoard` runs inside `SummaryBoard` (`C3-9`). Template and
`BranchTemplate` rules: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## Data reads

Only in `src/logic/**` (loaders / parsers, typically via `readContentJson`) →
`page.tsx` receives the view model and renders one template. **Nowhere else**
— not in components, hooks, or `page.tsx` reading JSON.

## The Hook

Product term **The Hook** is the final action on `SummaryBoard` that starts the
hand-off. The **hand-off payload** (SPEC §9.2) is what `<contacts>` reads from
`calc:handoff` through `src/contracts/handoff/`. On `<contacts>`, `contactForm`
is the form element name and `message` is its text field (`C1-4`).

1. On the calculator final screen, the visitor clicks **The Hook** inside
   `SummaryBoard`'s final actions (`C9.2-1`).
2. The click writes the hand-off payload to `calc:handoff` (`C9.2-3`,
   `C9.2-4`).
3. The browser opens `<contacts>`, which reads and validates the payload through
   `src/contracts/handoff/` without importing calculator helpers (`K1-2`).

Reaching the **final state** happens when the last visible step is committed or
when a `skip_to_final` escape is taken (`C4.2-1`, `C4.2-9`). That write goes to
`calc:progress:<branch>` only. It does not write `calc:handoff` or open
`<contacts>`. Webhook, email delivery and `POST` routes are out of scope
(`C1-3`, `C9.3-4`, ADR-0011).

**Prices** in every `SummaryBoard` come from `content/site/list-of-prices.json`
only.
The hand-off payload carries SummaryBoard output; nothing is recomputed on
`<contacts>` (`K4-3`). No second catalog and no hardcoded amounts.

## Page seam

Each site route `page.tsx` calls one Logic loader and renders one template.
The home route is `src/app/page.tsx` at `/` (no `/home` page file). Pages must
not import `content/` or embed business rules.

Limited exception: where dependency-cruiser allows, a small `actions.ts` next to
an `app/` route may call Logic so other app files (e.g. `not-found.tsx`) do not
import `src/logic/` directly. Prefer page → loader for normal pages.

## Site shell

Matches current code: `src/app/layout.tsx` calls `loadSiteChrome()`, then
`SiteShellTemplate` with `header` and `footer`. Header and footer sit outside
`<main id="main">`; route children render inside `main` only. Active nav link
uses `usePathname()` in the header (not per-page `currentPath`).

## Rendering and CSP

Public HTML is dynamically rendered so each response can carry a CSP nonce from
`src/proxy.ts`.

## Content layout

Nine top-level folders under `content/` today: `site/`, `home/`, `services/`,
`projects/`, `price-list/`, `about-us/`, `contacts/`, `privacy-policy/`,
`calculator/`. Page-owned JSON under `content/<slug>/`.

**`content/services/`:** `services.json` (the cards), one `<slug>.json` per
detail page (copy, `cta`, `bands`), `service-actions.json` (the calculator
button label; the other two end buttons reuse `content/site/navigation.json`)
and the reveal manifests a band names by `revealRef` (`stairs-reveal.json`,
`exterior-deck.json`).

**Price catalog (sole source):** `content/site/list-of-prices.json` —
`<price-list>`, every `<calculator>` branch, and every `SummaryBoard` line.

**Calculator Data:** `content/calculator/calculator-page.json` (the hub) and
one `<branch>.json` each for `bathroom`, `interior`, `exterior` and
`staircase`. A hub category marked `"available": false` has no branch page.

**`content/site/site-meta.json`:** required non-empty `siteName`, `description`,
and every `documentTitles` key in `SiteDocumentTitleKey` (`parseSiteMeta`). Do
not hardcode site name or default `<title>` in `layout.tsx`.

**Contact phone** is not in `content/`. It comes from env
`NEXT_PUBLIC_CONTACT_PHONE`; its label stays in
`content/contacts/contacts.json` (`K2-1`).

No Bulgarian user strings in TypeScript under `src/`. `C10-4` (no shared UI copy
file) applies to the calculator; site-wide JSON such as `page-hero.json` stays.

## Calculator

**Target site routes** (write page ids as `<slug>`; the real public URLs are
Bulgarian, see `src/contracts/site/siteRoutes.ts` and `ADR-0041`):

| URL                       | Role                        |
| ------------------------- | --------------------------- |
| `<calculator>`            | Hub: picker only (`C3-1`)   |
| `<calculator>/banya`      | Branch `bathroom`           |
| `<calculator>/vatreshni`  | Branch `interior`           |
| `<calculator>/vanshni`    | Branch `exterior`           |
| `<calculator>/stalbishta` | Branch `staircase` (`C3-2`) |

Not a single-URL wizard. The four branch pages reuse the same atoms, molecules,
organisms, templates, and hooks. Branches differ **only** by JSON — no
per-branch TypeScript, no `if (branch === …)` in UI or contracts (`C2-5`).
Hub and branch template composition: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

Only **The Hook** click on the final state opens `<contacts>` with the hand-off
(`C3-3`, `C9.2-1`). `<contacts>` does not own calculator flow Data.

### Browser storage (`C4.3`)

| Key                      | Content                      | Written        |
| ------------------------ | ---------------------------- | -------------- |
| `calc:progress:<branch>` | commit snapshot per branch   | on each commit |
| `calc:handoff`           | hand-off payload (SPEC §9.2) | on Hook click  |

Progress and hand-off are read **after mount** so server and client markup match
(`C4.3-6`). TTL, tariff version and invalid snapshots: SPEC §4.3.

## Config and checks

- Paths: `project.config.json`
- Import boundaries: `.dependency-cruiser.cjs` / `pnpm run lint:cruise`
- Gates, linters, tests and custom scripts: [docs/reference/gates.md](docs/reference/gates.md)
