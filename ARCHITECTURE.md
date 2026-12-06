---
kind: standard
id: architecture
title: "Architecture — Stefanov ProTiles"
status: active
created: 2026-11-04
updated: 2026-11-26
owner: human
related:
  - DESIGN-SYSTEM.md
  - GLOSSARY.md
  - GLOSSARY-MAP.md
  - project.config.json
  - .dependency-cruiser.cjs
  - docs/guides/agent-reference-ui-architecture.md
  - docs/reference/calculator-contact-channels.md
  - docs/reference/calculator-ui-inventory.md
  - docs/reference/STATE.md
  - docs/reference/system-design.md
  - docs/reference/calculator-target-ui-rebuild.md
  - docs/standards/contributing.md
  - docs/standards/error-handling.md
  - docs/standards/eslint-size-limits.md
  - docs/standards/naming.md
  - docs/standards/secrets.md
  - docs/standards/tsdoc.md
  - docs/INDEX.md
  - docs/runbooks/add-page-slug.md
---

## Architecture

Sole source of truth for layers, folder placement, data loading vs mutations,
**The Hook** wiring, and the calculator route shape. Product terms:
[GLOSSARY.md](GLOSSARY.md) (`Summary`, `The Hook`, `Step Card` — not Estimate /
Inquiry). Code symbols for those terms: [GLOSSARY-MAP.md](GLOSSARY-MAP.md).
Route and Data path registry: `project.config.json`.

## Columns

| Column        | Responsibility                            | Location                                                         |
| ------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| **UI**        | Layout, components, routes, theme CSS     | `src/app/`, `src/ui/components/`, `src/ui/hooks/`, `src/ui/CSS/` |
| **Logic**     | Read Data, validate, calculate, send mail | `src/logic/`                                                     |
| **Contracts** | View-model types shared by Logic and UI   | `src/contracts/`                                                 |
| **Data**      | Copy, catalog rows                        | `content/`                                                       |

Logic does not import React, Next, or UI. UI below the page does not read
`content/` and does not import Logic (Contracts only). Enforcement:
`.dependency-cruiser.cjs` (paths aligned with `project.config.json`).

| Layer                       | May import                                                         | May not import                             |
| --------------------------- | ------------------------------------------------------------------ | ------------------------------------------ |
| Page (`page.tsx`, layout)   | templates, loaders from `src/logic`                                | atoms, molecules, organisms                |
| Logic (`src/logic`)         | `content/`, `fs`, other `src/logic/**`, types from `src/contracts` | React, components, hooks, theme, `src/app` |
| Data (`content/`)           | text, numbers, URLs                                                | logic, JSX                                 |
| Contracts (`src/contracts`) | types and pure helpers, no I/O                                     | components, site, app, hooks, theme        |
| Hooks (`src/ui/hooks`)      | client behavior; types from `src/contracts`; user mutations (POST) | `src/logic`, reading Data                  |

Atomic UI levels and look: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## Folder tree

Not a live file list. Canonical routes/paths: `project.config.json`.

| Path             | Role                                                                | SoT                                 |
| ---------------- | ------------------------------------------------------------------- | ----------------------------------- |
| `content/`       | Data — Bulgarian copy, numbers, URLs only                           | this file + `project.config.json`   |
| `src/`           | Application source root                                             | this file                           |
| `src/app/`       | App Router pages and layouts                                        | this file                           |
| `src/app/api/`   | HTTP routes only (`inquiry/route.ts`); thin door into Logic         | this file (The Hook)                |
| `src/logic/`     | Loaders, parsers, The Hook processing; no React                     | this file                           |
| `src/contracts/` | View models + pure helpers; no I/O                                  | this file                           |
| `src/ui/`        | Components, hooks, CSS                                              | DESIGN-SYSTEM.md; frontend SKILL    |
| `src/ui/hooks/`  | Client behavior; **only** place for user mutations (POST/fetch)     | this file (Data reads vs mutations) |
| `public/`        | Product static assets (keep; do not delete/move unasked)            | docs/guides/images-and-media.md     |
| `scripts/`       | Repo maintenance and gates                                          | scripts/README.md                   |
| `docs/`          | Documentation (`docs/INDEX.md` only as docs index; no docs READMEs) | docs/INDEX.md                       |

Scratch images: only under `.tmp/`; delete when done; never commit. Details:
`docs/guides/images-and-media.md`.

## Data reads vs mutations

**Data reads:** only in `src/logic/**` (loaders / parsers, typically via
`readContentJson`) → `page.tsx` receives the view model and renders one
template. **Nowhere else** — not in components, hooks, or `page.tsx` reading
JSON.

**Mutations:** only in `src/ui/hooks/` (example: `useInquiryForm` →
`fetch("/api/inquiry")`). **Nowhere else** — not in components or Logic called
from the client for form POST.

## The Hook

One place for **The Hook** delivery (HTTP implementation names stay
`inquiry` / `useInquiryForm`):

1. `src/ui/hooks/` — client submit (`useInquiryForm` → `POST /api/inquiry`).
2. `src/app/api/inquiry/route.ts` — thin HTTP door (Content-Type, body size,
   JSON parse); then delegates to Logic.
3. `src/logic/contacts/` — domain validation and webhook delivery.

**The Hook** price lines use **`content/site/list-of-prices.json`** only. Do not
hardcode prices or invent a second catalog.

## Page seam

Each site route `page.tsx` calls one Logic loader and renders one template.
Pages must not import `content/` or embed business rules.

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

Nine top-level folders under `content/`: `site/` plus the eight page slugs
(`<home>`, `<services>`, `<projects>`, `<price-list>`, `<calculator>`,
`<about-us>`, `<contacts>`, `<privacy-policy>`). Page-owned JSON under
`content/<slug>/`.

**Price catalog (sole source):** `content/site/list-of-prices.json` —
`<price-list>`, every `<calculator>` branch, **Summary**, and **The Hook**
appends. No second catalog JSON and no hardcoded amounts.

**`content/site/site-meta.json`:** required non-empty `siteName`, `description`,
and every `documentTitles` key in `SiteDocumentTitleKey` (`parseSiteMeta`). Do
not hardcode site name or default `<title>` in `layout.tsx`.

No Bulgarian user strings in TypeScript under `src/`.

## Calculator

**Target site routes** (write page ids as `<slug>`):

| URL                      | Role                |
| ------------------------ | ------------------- |
| `<calculator>`           | Branch picker (hub) |
| `<calculator>/bathroom`  | Branch `bathroom`   |
| `<calculator>/interior`  | Branch `interior`   |
| `<calculator>/exterior`  | Branch `exterior`   |
| `<calculator>/staircase` | Branch `staircase`  |

Not a single-URL wizard. The four branch pages reuse the same atoms, molecules,
organisms, templates, and hooks; only Data / view models differ. Branch flow
JSON under `content/calculator/`; prices from
`content/site/list-of-prices.json` only. UI: **Step Card** + **Summary**.

The last calculator step always continues to `<contacts>` for **The Hook**.
`<contacts>` does not own calculator flow Data.

## Config and checks

- Paths: `project.config.json`
- Import boundaries: `.dependency-cruiser.cjs` / `pnpm cruise`
