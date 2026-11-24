---
kind: decision
id: ADR-0003
title: "src/ layer architecture — slugs, site, shared, and exceptions"
status: deprecated
created: 2026-11-10
updated: 2026-11-15
owner: human
related:
  - ../standards/decisions.md
  - ADR-0002-content-layer-folder-layout.md
  - ADR-0005-nonce-csp-dynamic-rendering.md
  - ADR-0006-knowledge-memory-protocol.md
  - ../../ARCHITECTURE.md
  - ../../TREE.md
  - ../guides/content-guide.md
  - ../runbooks/add-marketing-page.md
  - ../standards/error-handling.md
  - ../standards/eslint-size-limits.md
  - ../standards/naming.md
  - ../standards/secrets.md
  - ../standards/testing.md
---

DEPRECATED - DO NOT USE AS A SOURCE OF TRUTH. Current rules: ARCHITECTURE.md.

## src/ layer architecture — slugs, site, shared, and exceptions

## Context

User-facing code under `src/` must stay navigable as the product grows: many
routes, shared chrome, and a few cross-page building blocks. A single flat tree
(`site/`, loose `components/`, `hooks/`, `theme/`) makes ownership unclear and
encourages imports in the wrong direction.

We need a **stable folder grammar**: the public URL defines shape in `app/`;
other layers copy that trail where code is route-owned; **sitewide** and
**multi-route** code live in named buckets; **directories appear only when a
file needs them**.

Bulgarian copy stays in `content/` JSON; TypeScript and CSS under `src/` stay
English.

## Decision

### Top-level layout under `src/`

| Area             | Purpose                                                           |
| ---------------- | ----------------------------------------------------------------- |
| `app/`           | App Router pages, root `layout.tsx`, API routes                   |
| `logic/`         | Loaders, parsers, server-side inquiry handling, `readContentJson` |
| `contracts/`     | View models and pure types shared by logic and UI                 |
| `ui/CSS/`        | All global and site presentation styles                           |
| `ui/hooks/`      | Client behavior                                                   |
| `ui/components/` | Atoms, molecules, organisms, templates                            |

### Import direction

- `app` imports `ui` (templates) and `logic` (loaders); it does not import
  `content/`.
- `ui` imports `contracts` only, not `logic`.
- `logic` imports `contracts` and reads `content/` only through
  `logic/shared/readContentJson.ts`.
- `contracts` import neither logic nor ui.

Dependency-cruiser and ESLint enforce this graph.

### Page slugs (main public routes)

Eight top-level site pages, each with one slug name used in URLs and folders:

`home`, `services`, `projects`, `price-list`, `calculator`, `about-us`,
`contacts`, `privacy-policy`.

The same names appear as top-level folders under `content/`. `app/api/` is not a
page slug.

### Universal folders: `site/`, `shared/`, `<slug>/…`

Applies to `logic/`, `contracts/`, `ui/components/templates/`,
`ui/components/organisms/`, and `ui/hooks/` when those layers use route folders:

| Folder         | Use                                                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`<slug>/…`** | Belongs to **one** URL — the top-level slug or a nested segment once that route exists. Nested folders **match the folder trail under `app/`** starting at the top-level slug. |
| **`site/`**    | **Every** page: chrome, meta, navigation, footer, sitewide loaders, global theme hooks, header/footer organisms.                                                               |
| **`shared/`**  | **Two or more** routes, but **not** on every route — e.g. `PageHero`, `parsePagesData`, pricing catalog loaders used by calculator and price-list.                             |

**Placement (every layer that uses `site/`, `shared/`, or slug folders):** **one
URL** → `<slug>/…`. **Every** public route → `site/`. **Anything else** →
`shared/`.

Do not place code under `site/` because its Data file lives under
`content/site/` — use the placement test on **which routes use the code**, not
on the Data path alone.

**`content/site/` is Data only.** The same folder names (`site/`, `shared/`,
slug trees) appear under `logic/`, `contracts/`, and UI route folders with
**different** placement rules — never infer Logic or UI folders from a JSON path
alone.

**`logic/shared/`** holds infrastructure (e.g. `readContentJson`) and Logic that
belongs in **`shared/`** by the rule above. Same word as UI `shared/`, different
directory — do not merge across layers.

**No placeholder directories:** create `<slug>/…` (or a nested segment) **only
when the first file is added**. Do not create eight empty hook or organism
folders for symmetry.

**`app/`** and live **`templates/<slug>/`** are exceptions at the top level:
each of the eight main routes has `app/<slug>/page.tsx` and a matching template
folder.

### `app/` — URL equals folder path

- One `page.tsx` per route segment: `app/<slug>/page.tsx`.
- Nested public URLs: `app/<slug>/<sub>/page.tsx` when that subpage exists.
- `layout.tsx` is **shell only** (fonts, globals, theme boot, site chrome
  template, sitewide loaders) — no page body logic.
- **Public `/`:** implement as `app/home/page.tsx`, not `app/page.tsx`. In
  `next.config.ts`, rewrite `/` to `/home` and permanently redirect `/home` to
  `/` so the address bar stays on `/`.
- Hosting “root directory” settings (e.g. Vercel) choose **where the project
  lives on disk**; they do not map `/` to `home`. Routing is App Router +
  `next.config.ts` only.

### HTTP API (`app/api/`)

All **Route Handlers** live under **`app/api/`** — the App Router location for
non-page HTTP endpoints. There is **no** parallel `src/api/` tree.

| Rule                | Detail                                                                                                                                                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Path**            | `app/api/<segment>/route.ts` (add segments only when a new endpoint ships).                                                                                                                                                            |
| **Not a page slug** | API segments do not use the eight page-slug grammar, `templates/`, or `page.tsx`.                                                                                                                                                      |
| **Thin handler**    | `route.ts` holds **HTTP boundary** checks (Content-Type, size, JSON parse), calls **`logic/`** for domain validation and work, returns the response. No domain rules or persistent I/O inlined in the route beyond what Next requires. |
| **Logic ownership** | Domain work lives under **`logic/`** (e.g. inquiry under `logic/contacts/`). Types in **`contracts/`** on the owning page slug.                                                                                                        |
| **UI**              | Handlers do not import templates, organisms, or molecules. Client forms may `fetch` the API from hooks on the relevant page slug.                                                                                                      |
| **Layout**          | Routes under `app/api/` are outside the HTML shell; they do not use page templates.                                                                                                                                                    |

New endpoints: add `app/api/<name>/route.ts` plus logic (and contracts if
needed) in the same change. Do not pre-create empty `app/api/*` folders.

### Subpages

**Shipped dynamic detail routes:** `app/services/[slug]/page.tsx` (e.g.
`/services/bathroom`) and `app/projects/[slug]/page.tsx` (e.g.
`/projects/<gallery-slug>`). Data stays under the owning top-level
`content/<slug>/`. Logic, contracts, templates, organisms, and hooks use the
**same path trail** as `app/` under that slug when the route needs them.

Future **static** nested segments (e.g.
`app/services/tile-installation/page.tsx`) must mirror the same folder trail in
logic, contracts, templates, organisms, and hooks when product ships that URL.
Add `content/` JSON under the **owning** top-level slug when copy for that URL
exists.

A JSON file such as `content/calculator/bathroom.json` is **calculator flow
data** for the single route `/calculator`, not a separate URL and not a subpage.

### Layer exceptions

| Path                                 | Rule                                                                                                                                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/CSS/`                            | Sole CSS root: `globals.css`, `tokens/`, `site/*.css`. The directory name **`CSS`** is the only PascalCase folder segment under `src/`; CSS file names remain kebab-case. No per-route CSS directory tree.       |
| `ui/components/atoms/`, `molecules/` | Flat. One grouped subtree: `molecules/calculator/` for the shared calculator wizard UI.                                                                                                                          |
| Inquiry (example API)                | `app/api/inquiry/route.ts` — see **HTTP API** above. Not a page slug. Logic: `logic/contacts/` (+ calculator append in `logic/calculator/`). Types on owning slugs in `contracts/`.                              |
| Server actions (limited)             | Where dependency-cruiser allows, a small `actions.ts` under `app/` may call Logic so other app files (e.g. `not-found.tsx` → `app/home/actions.ts`) avoid a direct `logic/` import. Not a general UI→Logic path. |
| Calculator route                     | One wizard UI stack; branch differences live in `content/calculator/*.json`, not in per-branch component trees under `src/`.                                                                                     |

### Checkers

Repository scripts and tests may assert: allowed `app/` routes, template pairing
with `app/**/page.tsx`, logic and contracts paths, layout shell imports, and
dependency-cruiser boundaries. Exact script names are tooling, not part of this
decision.

## Consequences

- New route work: add `app/` first, then template, logic, and contracts; add
  organisms and hooks **only when needed** under the mirroring trail or
  `shared/` / `site/`.
- Choosing the wrong bucket (`site` vs `shared` vs slug) is fixed by moving
  files, not by adding parallel “utility” folders.
- Extending `content/` for nested URLs follows the same slug ownership rules as
  top-level pages; a tenth top-level `content/` directory requires a new
  decision.
- Renaming a public slug touches every layer that mirrors `app/` for that route.
