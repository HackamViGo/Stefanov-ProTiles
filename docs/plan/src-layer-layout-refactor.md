---
kind: runbook
id: src-layer-layout-refactor
title: "src/ layer layout — master implementation plan"
status: active
created: 2026-11-09
updated: 2026-11-10
owner: human
related:
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - archive/content-folder-layout-refactor.md
  - ../../TREE.md
  - ../../ARCHITECTURE.md
---

# src/ layer layout — master implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: `subagent-driven-development` or `executing-plans`. Track steps with `- [ ]`.

**Goal:** Re-home every file under `src/` into the agreed UI | Logic | Contracts tree (excluding `content/`, which is frozen).

**Architecture:** Canonical policy in **[ADR-0003](../decisions/ADR-0003-src-layer-architecture.md)** — eight slugs + **`site/`** + **`shared/`**, mirror **`app/`**, no placeholder folders, layer exceptions (`ui/CSS/`, flat atoms/molecules). This runbook holds the **file map** and **phases**; home `/` rewrites: [below](#home-slug-and-public-url-).

**Tech stack:** Next.js App Router, pnpm, vitest contracts, `check:light`, dependency-cruiser.

**Not routing:** Vercel **Root Directory** (deploy folder on disk) does **not** map `/` to `app/home/` — only App Router files + `next.config.ts` do.

## Global constraints

- **Do not change `content/`** — no moves, edits, or contract changes tied to Data paths.
- **Bulgarian copy** stays in JSON only; English in all TS/TSX/CSS under `src/`.
- **Import direction:** `app` (pages, layout, API) imports `ui` (templates) and `logic` (loaders); `ui` uses `contracts` only (not `logic`); `logic` reads `content/` via `readContentJson`; `contracts` never import logic or ui.
- **`pnpm run check`** must pass after each migration slice (atomic commits).
- **Calculator shared stack** (ADR-0001) is about **one wizard + JSON branches**, not a contracts folder exception — `contracts/calculator/` _is_ the calculator slug folder.
- **No placeholder directories** — [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md); detail: [No placeholder directories](#no-placeholder-directories).

## Locked decisions (do not reopen during migration)

| Topic                        | Decision                                                                                                                                            | Rationale                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **`app/design/`**            | **Delete** `src/app/design/page.tsx` and remove `"/design"` from `project.config.json`                                                              | Not one of the eight slugs; no separate dev preview route                                                   |
| **`parsePagesData`**         | **`logic/shared/parsePagesData.ts`**                                                                                                                | Six inner loaders use `content/site/page-hero.json`; not home, not calculator → **3+ routes, not sitewide** |
| **`CtaBanner`**              | **`ui/components/organisms/home/CtaBanner.tsx`**                                                                                                    | Only `HomePageTemplate` uses it → **one URL**                                                               |
| **Pricing catalog stack**    | **`logic/shared/`** (`pricingTypes.ts`, `loadPricingCatalog.ts`, display/section helpers — see file map)                                            | Calculator + price-list → **not every route** → **`shared/`** (not `site/` because of `content/site/` path) |
| **`parseHomeData.ts` split** | Home-only parsers stay under **`logic/home/`**; **`parseServicesData`** → **`logic/services/parseServicesData.ts`** (new file split out in Phase 3) | `/services` owns services list parser; home keeps hero, trust, projects, testimonials, assemble             |

---

## Architecture ADR

Cross-layer rules: **[ADR-0003](../decisions/ADR-0003-src-layer-architecture.md)**. This runbook: **migration steps** and **per-file moves** only.

### contracts: calculator & inquiry (not “special cases”)

- **`contracts/calculator/**`** — normal **`<slug>/`** folder for route `/calculator`. ADR-0001 only limits _how much_ TS you add per branch (data-first), not where types live.
- **`inquiry`** — **not a public route**; no `contracts/inquiry/` in the target tree:
  - `inquiryFormLabels.ts` → `contracts/contacts/inquiryFormLabels.ts` (form on contacts).
  - `calculatorHandoff.ts` → `contracts/calculator/calculatorHandoff.ts` (handoff from calculator).
- **API** stays `app/api/inquiry/route.ts`; logic stays under `logic/contacts/` + `logic/calculator/` (see file map).

### Folder semantics (`site/` vs `shared/` vs slug trees)

**Canonical path rule:** See [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md). Only **`app/`** has the extra **`/` → `app/home/`** rewrite (details below).

Layers that use **`site/`**, **`shared/`**, and slug trees: **`logic/`**, **`contracts/`**, **`templates/`**, **`organisms/`**, **`hooks/`** (slug dirs only when hooks exist). **`ui/CSS/`** keeps a single **`site/*.css`** bundle (no per-route CSS dirs in this refactor).

| Folder         | When to use                                                                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`<slug>/…`** | Code or types **owned by one route** (top-level slug or a subpath). Nest folders exactly like `app/<slug>/…` (e.g. `services/tile-installation/` when that subpage exists). |
| **`site/`**    | **Sitewide** — used on **every** page (chrome, meta, navigation, footer, header/footer organisms, chrome loaders, global theme hooks).                                      |
| **`shared/`**  | **Two or more** routes, but **not** on every route (e.g. `PageHero`, `parsePagesData`, pricing catalog).                                                                    |

**Placement test (one rule, every layer — `logic/`, `contracts/`, UI route folders; same words, different trees):**

1. **One URL** → **`<slug>/…`**
2. **Every** public route → **`site/`**
3. **Anything else** → **`shared/`**

**Data path ≠ Logic folder:** JSON under `content/site/` does **not** automatically mean `logic/site/` — apply the test on **which routes run the code**.

**Same folder names, different layers:** `content/site/` is Data only; `logic/site/`, `contracts/site/`, etc. follow the three rules above, not “whatever is under `content/site/`”.

**`logic/shared/`** vs UI **`shared/`:** same words, different trees (e.g. `readContentJson` lives in **`logic/shared/`**; `PageHero` in **`organisms/shared/`**). Never merge those directories across layers.

**`atoms/`** and **`molecules/`** stay **flat** (plus `molecules/calculator/` only). No slug subfolders under atoms/molecules.

Top-level slugs today: the **eight main page slugs** + `api/`. Names align with **`content/`** top-level dirs (`home/`, `services/`, …).

### No placeholder directories

During this refactor, **do not** create slug (or nested) folders “for completeness.” A directory appears **with the first file** that belongs there.

| Layer        | After migration (today’s code)                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`       | Eight slug dirs — each has a live `page.tsx`.                                                                                                                                   |
| `templates/` | One folder per live route template (eight slugs + `templates/site/`).                                                                                                           |
| `logic/`     | `shared/`, `site/`, and a slug folder **only when** that slug has loader/parser files (per file map).                                                                           |
| `contracts/` | Slug dirs when split files exist; **no** empty slug stubs.                                                                                                                      |
| `organisms/` | `site/`, `shared/`, and slug dirs **only for organisms that exist** (e.g. no `organisms/about-us/` until an about-us–only organism exists — `ProseSection` stays in `shared/`). |
| `hooks/`     | **`site/`**, **`contacts/`**, **`calculator/`** only — **not** eight slug folders. Add `ui/hooks/<slug>/` when a new hook file is added for that route.                         |

Subpages: only when a nested `page.tsx` exists (`bathroom.json` under `content/calculator/` is **not** a subpage) — [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md).

### Home slug and public URL `/`

**Goal:** Same **`home/`** folder in `app/`, `logic/`, `contracts/`, `templates/`, `organisms/`, and `content/`; visitors always see **`https://…/`** in the bar, not `/home/`.

| Layer                 | Rule                                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `content/`            | Already `content/home/` (frozen).                                                                                      |
| `app/`                | **`src/app/home/page.tsx`** — same pattern as `app/services/page.tsx`. **Delete** `src/app/page.tsx` after the move.   |
| `next.config.ts`      | **Rewrite** `/` → `/home` (internal). **Redirect** `/home` → `/` (permanent) so `/home` is not a public duplicate URL. |
| `project.config.json` | `routes["/"]` documents `src/app/home/page.tsx` and the rewrite (canonical URL stays `/`).                             |
| Templates             | `ui/components/templates/home/HomePageTemplate.tsx`.                                                                   |
| `layout.tsx`          | Unchanged role: `templates/site/SiteShellTemplate.tsx` (sitewide shell).                                               |

**Implement in `next.config.ts`** (adjust types import to match repo `next.config.ts`):

```ts
async rewrites() {
  return [{ source: "/", destination: "/home" }];
},
async redirects() {
  return [{ source: "/home", destination: "/", permanent: true }];
},
```

**Verify after Phase 1:** `pnpm run build`; hit `/` and confirm address bar stays `/`; `GET /home` returns 308/301 to `/`.

### globals.css + `theme/` → `ui/CSS/` (now)

- Move **`src/app/globals.css`** → **`src/ui/CSS/globals.css`** (update `@import` paths to sibling `tokens.css` + `site/*.css`).
- **`git mv src/theme/**`→`src/ui/CSS/**`** (preserve `tokens/`, `tokens.css`, `site/*.css` layout under `ui/CSS/`).
- **`app/layout.tsx`** imports `../ui/CSS/globals.css` only — no CSS left under `app/`.
- **No `styles/<slug>/` split** in this refactor — keep today’s flat `ui/CSS/site/*.css` bundle.

### `price-list` naming (like `about-us`)

- URL + folder: **`price-list`**. Contract file: **`contracts/price-list/priceListPage.ts`** (not `pricingPage.ts`). Types stay `PriceListPageViewModel`, `PriceListBlockView`.
- Logic today: `loadPriceListPage.ts` lives under `site/pricing/` — target **`logic/price-list/loadPriceListPage.ts`** only (catalog helpers → **`logic/shared/`**, see file map).

### `parseAboutUsData.ts`

- **Keep** — moves with `loadAboutUsPage` to `logic/about-us/parseAboutUsData.ts` (parses `about-us.json` sections; no deletion).

### Enforcement (specified now; wired in Phase 7 + `check:light`)

| Check                                 | What                                                                                                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `scripts/check-app-routes.ts`         | Route dirs = **8 slugs** + `api` only; **require** `app/home/page.tsx`; **forbid** `app/page.tsx` and `app/design/`.                                   |
| `scripts/check-layout-shell.ts`       | `layout.tsx` shell allowlist only.                                                                                                                     |
| `scripts/check-template-routes.ts`    | Template path mirrors every `app/**/page.tsx` (non-`api`).                                                                                             |
| `scripts/check-logic-layout.ts`       | Files only under `logic/shared`, `logic/site`, `logic/<slug>`; **pricing catalog only under `logic/shared/`** (no `pricingTypes` under `logic/site/`). |
| `scripts/check-contracts-layout.ts`   | No loose `.ts` at `contracts/` root.                                                                                                                   |
| `scripts/check-placement-rules.ts`    | Static rules from ADR placement (forbidden paths, e.g. `organisms/shared/CtaBanner` after move).                                                       |
| `scripts/check-test-registry.ts`      | Every `tests/**/*.test.ts` listed in `tests/manifest.lock.json` with SHA-256; **fail** on add/remove/change without owner approval signature.          |
| `scripts/check-bypass-annotations.ts` | Fail on new `eslint-disable`, `@ts-ignore`, `depcruise ignore`, `knip` ignore in `src/` and `scripts/` (tiny allowlist file).                          |
| `scripts/check-coverage-floor.ts`     | After `vitest run --coverage`, every **enforced** source file &lt; 75% lines → fail (see [Coverage](#coverage-75-per-enforced-file)).                  |
| `.dependency-cruiser.cjs`             | Zones + `no-ui-to-logic`, contracts isolation, **forbid** `src/site/**` after Phase 3.                                                                 |
| `knip.jsonc`                          | Entry points for `src/logic`, `src/ui`, `src/contracts`; **no** silent `ignore` without allowlist.                                                     |
| ESLint                                | `app/layout.tsx`, `route.ts`, import boundaries; **ban** `eslint-disable` except via allowlist.                                                        |

---

## TDD, tests, and gate discipline

**Policy:** No migration slice without **red → green** tests. Tests **survive** the refactor; renames use `git mv` and update manifest in the **same owner-approved** commit as test edits.

### Workflow (every Phase 1–7 slice)

1. **Red** — Add or extend Vitest contract tests for the **target paths and behavior** of this slice (paths may still be legacy in repo; tests assert **post-slice** tree — use `skip` only until Phase 0 registry exists, then no `skip` for layout contracts).
2. **Move / implement** — `git mv` + imports per file map.
3. **Green** — `pnpm run test:contracts` (see below) + `pnpm run check:light`.
4. **Register** — Owner runs `pnpm run test:registry:approve` (see below); commit `tests/manifest.lock.json` + `tests/manifest.lock.json.sig`.

### Test layout (target, mirrors `src/`)

| Tree                 | Purpose                                                         |
| -------------------- | --------------------------------------------------------------- |
| `tests/logic/**`     | Loaders, parsers, inquiry (replaces `tests/site/**` in Phase 3) |
| `tests/contracts/**` | Pure types/helpers (exists; extend)                             |
| `tests/ui/**`        | Template/route pairing, shell rules                             |
| `tests/audit/**`     | Content, CSS, tokens (exists)                                   |
| `tests/gates/**`     | Scripts that mirror `scripts/check-*.ts` expectations           |

**Inventory:** Every `tests/**/*.test.ts` file has one row in `tests/manifest.lock.json` (`path`, `sha256`, `added`). New tests **must** be registered before merge.

### Owner-only test registry (anti tamper)

**Goal:** Agents/CI cannot delete, weaken, or rewrite tests without failing `check:light`. Only the **human owner** can bless manifest changes.

| Artifact                       | Role                                                     |
| ------------------------------ | -------------------------------------------------------- |
| `tests/manifest.lock.json`     | Canonical list + SHA-256 of every test file (committed). |
| `tests/manifest.lock.json.sig` | HMAC-SHA256 of manifest bytes (committed).               |
| `TEST_REGISTRY_APPROVE_KEY`    | **Not in repo.** Owner machine + CI secret store only.   |

**`scripts/check-test-registry.ts`** (runs in `check:light`):

- Hash every `tests/**/*.test.ts`; compare to manifest; **missing/extra/changed** → exit 1.
- Recompute HMAC with key from env; compare to `.sig`; mismatch → exit 1.

**`scripts/approve-test-registry.ts`** (owner only, interactive):

- Requires TTY **or** `TEST_REGISTRY_APPROVE_KEY` in environment.
- Prompt: type `APPROVE TEST REGISTRY` + short reason (logged in manifest metadata).
- Writes updated `manifest.lock.json` + `.sig`; owner commits both.

**CI:** No key → cannot approve; PR that changes tests without valid `.sig` **fails**. Owner approves locally and pushes signed manifest.

**Hooks:** `pre-commit` runs `check-test-registry` when any file under `tests/` changed (same as `check:light` subset).

### Coverage: 75% per enforced file

**Enforced globs** (lines coverage, Istanbul via Vitest):

- `src/logic/**/*.ts` (excl. `*.d.ts`)
- `src/contracts/**/*.ts`
- Pure helpers under `scripts/check-*.ts` and `scripts/content-audit/**` where unit-testable

**Excluded** (no per-file floor): `src/app/**/page.tsx`, `src/app/layout.tsx`, `src/app/api/**/route.ts`, `src/ui/**/*.tsx`, `src/ui/CSS/**`, config files.

**Gate:** `pnpm run test:coverage` then `scripts/check-coverage-floor.ts` — any enforced file &lt; **75%** lines → fail. Raise floor only via owner-approved change to `coverage-policy.json` (signed like test manifest).

**TDD tie-in:** New Logic file in a slice → new or extended test in same slice; coverage counted before slice is “done”.

### `check:light` order (target after Phase 7)

```
eslint → lint:css → tsc → knip → jscpd → depcruise
→ check-test-registry → check-bypass-annotations
→ vitest run tests/gates tests/contracts tests/logic tests/ui tests/audit
→ test:coverage + check-coverage-floor
→ check-tsdoc → check-content-layout
→ check-app-routes → check-layout-shell → check-template-routes
→ check-logic-layout → check-contracts-layout → check-placement-rules
```

Add npm scripts: `test:contracts`, `test:coverage`, `test:registry:check`, `test:registry:approve`.

### Anti-bypass matrix (implement in Phase 7; maintain ongoing)

| Bypass attempt                          | Countermeasure                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Delete / gut tests                      | `check-test-registry` + HMAC sig                                                                |
| `test.skip` / `todo` on contract tests  | ESLint rule `vitest/no-disabled-tests` on `tests/gates`, `tests/ui`, `tests/logic` layout tests |
| `eslint-disable`                        | `check-bypass-annotations` + ESLint `no-warning-comments` / custom                              |
| `@ts-ignore` / `@ts-expect-error`       | Same script; allowlist in `scripts/bypass-allowlist.json` (owner edits only, in manifest)       |
| depcruise `/* cruise ignore */`         | Grep gate in `check-bypass-annotations`                                                         |
| Wrong folder (pricing in `logic/site/`) | `check-logic-layout` + `check-placement-rules`                                                  |
| UI imports Logic                        | depcruise zone `ui-no-logic`                                                                    |
| Parallel `src/site` after migrate       | depcruise **forbid** `src/site`                                                                 |
| knip unused export = “hide” dead API    | knip production mode; no broad ignores                                                          |
| `git commit --no-verify`                | Document: owner policy; hooks still run on CI                                                   |
| Husky skip on CI                        | CI runs full `check:light` always                                                               |

**Honest limit:** A maintainer with repo admin and `--no-verify` + forged approval can still bypass. **CI + signed manifest + no key in agent env** makes agent bypass **impractical**; claim **“0%”** is not literal — goal is **fail by default**.

### Phase 0 — TDD bootstrap (docs + first red tests)

- [x] Add this section’s artifacts to repo: empty `tests/manifest.lock.json` + sig workflow docs in `docs/standards/testing.md`.
- [x] Scaffold `scripts/check-test-registry.ts`, `approve-test-registry.ts`, `check-bypass-annotations.ts` (stub fail until Phase 7).
- [x] Add **`tests/gates/appRoutesContract.test.ts`** (red until Phase 1): eight slugs, `home/`, no `design/`.
- [x] Add **`tests/gates/logicLayoutContract.test.ts`** (red until Phase 3): pricing under `logic/shared/`.
- [x] Owner: initial `test:registry:approve`.

### Per-phase TDD (append to each phase checklist)

| Phase | Red test(s) first (gates / logic / ui)                                                                            |
| ----- | ----------------------------------------------------------------------------------------------------------------- |
| 1     | `tests/gates/appRoutesContract.test.ts`, `tests/gates/homeRewriteContract.test.ts`                                |
| 2     | `tests/gates/cssEntryContract.test.ts` (`ui/CSS/globals.css` only)                                                |
| 3     | `tests/gates/logicLayoutContract.test.ts`, migrate `tests/site/**` → `tests/logic/**` + coverage on moved parsers |
| 4     | `tests/contracts/**` per slug split; no root `marketingPages`                                                     |
| 5     | `tests/ui/templates/templateRouteContract.test.ts`, placement (`CtaBanner` in `home/`)                            |
| 6     | `tests/gates/layoutShellContract.test.ts`                                                                         |
| 7     | Wire all scripts; full `check:light`; sign registry; coverage floor green                                         |

---

## Expected tree (summary)

Folders only — end state under `src/` after all phases. **`content/`** unchanged (same 8 slug dirs + `site/`). Root **`next.config.ts`** (not under `src/`) holds `/` rewrites.

```
src/
├── env.d.ts
├── app/
│   ├── layout.tsx
│   ├── api/inquiry/route.ts
│   ├── home/page.tsx              ← public /
│   ├── about-us/page.tsx
│   ├── calculator/page.tsx
│   ├── contacts/page.tsx
│   ├── price-list/page.tsx
│   ├── privacy-policy/page.tsx
│   ├── projects/page.tsx
│   └── services/page.tsx
├── contracts/
│   ├── site/
│   ├── home/
│   ├── about-us/
│   ├── calculator/                  (+ existing calculator/*.ts)
│   ├── contacts/
│   ├── price-list/
│   ├── privacy-policy/
│   ├── projects/
│   └── services/
├── logic/
│   ├── shared/
│   ├── site/
│   ├── home/
│   ├── about-us/
│   ├── calculator/
│   ├── contacts/
│   ├── price-list/
│   ├── privacy-policy/
│   ├── projects/
│   └── services/
└── ui/
    ├── CSS/                         globals.css, tokens/, site/*.css
    ├── hooks/
    │   ├── site/
    │   ├── contacts/
    │   └── calculator/              (+ internal subdirs unchanged)
    └── components/
        ├── atoms/                   flat
        ├── molecules/                 flat + calculator/
        ├── organisms/
        │   ├── site/
        │   ├── shared/
        │   ├── home/
        │   ├── calculator/
        │   ├── contacts/
        │   ├── price-list/
        │   ├── projects/
        │   └── services/
        └── templates/
            ├── site/
            ├── home/
            ├── about-us/
            ├── calculator/
            ├── contacts/
            ├── price-list/
            ├── privacy-policy/
            ├── projects/
            └── services/
```

**Deleted / gone:** `src/app/page.tsx`, `src/app/design/page.tsx`, `src/app/globals.css`, `src/site/**`, `src/theme/**`, `src/components/**`, `src/hooks/**`, flat `src/contracts/*.ts`, `contracts/marketingPages.ts`, `contracts/inquiry/`, monolithic `site/marketing/parseHomeData.ts` (after split).

---

## Target tree — every current file mapped

Legend: `→` = git mv destination (path relative to `src/` unless noted).

```
src/
├── env.d.ts                              → keep (root)
│
├── app/                                  see ADR-0003
│   ├── layout.tsx                        → keep; trim to shell-only; update import paths
│   ├── home/page.tsx                     ← app/page.tsx (public `/` via next.config rewrites)
│   ├── about-us/page.tsx                 → keep
│   ├── calculator/page.tsx               → keep
│   ├── contacts/page.tsx                 → keep
│   ├── price-list/page.tsx               → keep
│   ├── privacy-policy/page.tsx           → keep
│   ├── projects/page.tsx                 → keep
│   ├── services/page.tsx                 → keep
│   └── api/inquiry/route.ts              → keep
│   (delete app/page.tsx after home/ move; delete app/globals.css after move)
│
(next.config.ts at repo root — Phase 1; not under `src/`)
│
├── contracts/
│   ├── site/
│   │   ├── siteMeta.ts                   ← contracts/siteMeta.ts
│   │   ├── siteChrome.ts                 ← contracts/siteChrome.ts
│   │   ├── pageHero.ts                   ← contracts/pageHero.ts
│   │   └── themeChoice.ts                ← contracts/themeChoice.ts
│   ├── home/
│   │   └── homePage.ts                   ← contracts/homePage.ts
│   ├── services/
│   │   └── servicesPage.ts               ← split from contracts/marketingPages.ts
│   ├── projects/
│   │   └── projectsPage.ts               ← split from marketingPages.ts
│   ├── about-us/
│   │   └── aboutUsPage.ts                ← split from marketingPages.ts
│   ├── privacy-policy/
│   │   └── privacyPolicyPage.ts          ← split from marketingPages.ts
│   ├── contacts/
│   │   ├── contactsPage.ts               ← split from marketingPages.ts
│   │   └── inquiryFormLabels.ts          ← contracts/inquiry/inquiryFormLabels.ts
│   ├── price-list/
│   │   └── priceListPage.ts              ← rename contracts/pricingPage.ts (imports → `@/contracts/price-list/priceListPage`)
│   ├── calculator/
│   │   ├── calculatorPage.ts             ← contracts/calculatorPage.ts
│   │   ├── calculatorHandoff.ts          ← contracts/inquiry/calculatorHandoff.ts
│   │   └── …                             ← all other contracts/calculator/*.ts (unchanged names)
│   └── (delete marketingPages.ts, contracts/inquiry/ after split)
│
├── logic/                                (replaces site/)
│   ├── shared/
│   │   ├── readContentJson.ts            ← site/shared/readContentJson.ts
│   │   ├── parsePagesData.ts             ← site/marketing/parsePagesData.ts
│   │   ├── loadPricingCatalog.ts         ← site/pricing/loadPricingCatalog.ts
│   │   ├── loadPricingDisplayLabels.ts   ← site/pricing/loadPricingDisplayLabels.ts
│   │   ├── listPublicCatalogBySection.ts ← site/pricing/listPublicCatalogBySection.ts
│   │   ├── formatCatalogLaborPrice.ts    ← site/pricing/formatCatalogLaborPrice.ts
│   │   ├── parsePricingDisplayLabels.ts  ← site/pricing/parsePricingDisplayLabels.ts
│   │   ├── parsePricingOfferBadges.ts    ← site/pricing/parsePricingOfferBadges.ts
│   │   ├── pricingDisplayLabels.ts       ← site/pricing/pricingDisplayLabels.ts
│   │   └── pricingTypes.ts               ← site/pricing/pricingTypes.ts
│   ├── site/
│   │   ├── loadSiteChrome.ts             ← site/chrome/loadSiteChrome.ts
│   │   ├── loadSiteMeta.ts               ← site/chrome/loadSiteMeta.ts
│   │   ├── parseChromeUi.ts              ← site/chrome/parseChromeUi.ts
│   │   ├── parseNavigation.ts            ← site/chrome/parseNavigation.ts
│   │   ├── parseSiteMeta.ts              ← site/chrome/parseSiteMeta.ts
│   │   ├── assertContentStrings.ts       ← site/marketing/assertContentStrings.ts
│   │   └── mapCatalogItems.ts            ← site/marketing/mapCatalogItems.ts (footer chrome on every route)
│   ├── home/
│   │   ├── loadHomePage.ts               ← site/marketing/loadHomePage.ts
│   │   ├── parseHomeData.ts              ← split: home hero/trust/projects/testimonials fns from site/marketing/parseHomeData.ts
│   │   └── assembleHomePageViewModel.ts    ← site/marketing/assembleHomePageViewModel.ts
│   ├── about-us/
│   │   ├── loadAboutUsPage.ts            ← site/marketing/loadAboutUsPage.ts
│   │   └── parseAboutUsData.ts           ← site/marketing/parseAboutUsData.ts
│   ├── services/
│   │   ├── loadServicesPage.ts           ← site/marketing/loadServicesPage.ts
│   │   └── parseServicesData.ts          ← split from parseHomeData.ts (delete monolith after split)
│   ├── projects/
│   │   └── loadProjectsPage.ts           ← site/marketing/loadProjectsPage.ts
│   ├── privacy-policy/
│   │   ├── loadPrivacyPolicyPage.ts      ← site/marketing/loadPrivacyPolicyPage.ts
│   │   └── parsePrivacyPolicyData.ts     ← site/marketing/parsePrivacyPolicyData.ts
│   ├── contacts/
│   │   ├── loadContactsPage.ts           ← site/marketing/loadContactsPage.ts
│   │   ├── contactsPageTypes.ts          ← site/marketing/contactsPageTypes.ts
│   │   ├── processInquiry.ts             ← site/inquiry/processInquiry.ts
│   │   ├── inquiryTypes.ts               ← site/inquiry/inquiryTypes.ts
│   │   └── readPublicContact.ts          ← site/inquiry/readPublicContact.ts
│   ├── price-list/
│   │   └── loadPriceListPage.ts          ← site/pricing/loadPriceListPage.ts
│   └── calculator/
│       ├── loadCalculatorPage.ts         ← site/calculator/loadCalculatorPage.ts
│       ├── loadInquiryCalculatorAppend.ts  ← site/inquiry/loadInquiryCalculatorAppend.ts
│       ├── buildCalculatorCatalog.ts     ← site/calculator/buildCalculatorCatalog.ts
│       ├── buildFlowViewModel.ts           ← site/calculator/buildFlowViewModel.ts
│       ├── parseCalculatorPageCopy.ts    ← site/calculator/parseCalculatorPageCopy.ts
│       ├── parseFlow.ts                  ← site/calculator/parseFlow.ts
│       ├── parseFlowAssert.ts            ← site/calculator/parseFlowAssert.ts
│       ├── parseFlowEscape.ts            ← site/calculator/parseFlowEscape.ts
│       ├── parseFlowGroup.ts             ← site/calculator/parseFlowGroup.ts
│       ├── parseFlowOption.ts            ← site/calculator/parseFlowOption.ts
│       ├── parseFlowPrompt.ts            ← site/calculator/parseFlowPrompt.ts
│       ├── parseFlowStep.ts              ← site/calculator/parseFlowStep.ts
│       ├── parseFlowStepFields.ts        ← site/calculator/parseFlowStepFields.ts
│       ├── parseFlowValidate.ts          ← site/calculator/parseFlowValidate.ts
│       └── recomputeEstimate.ts          ← site/calculator/recomputeEstimate.ts
│
└── ui/
    ├── CSS/                                (replaces src/theme/)
    │   ├── globals.css                     ← app/globals.css + @imports
    │   ├── tokens.css                      ← theme/tokens.css
    │   ├── tokens/
    │   │   ├── index.css
    │   │   ├── primitives.css
    │   │   ├── scale.css
    │   │   ├── themes.css
    │   │   └── README.md
    │   └── site/
    │       ├── base.css
    │       ├── brand.css
    │       ├── buttons.css
    │       ├── calculator.css
    │       ├── footer.css
    │       ├── header.css
    │       ├── hero.css
    │       ├── inquiry.css
    │       ├── pricing.css
    │       ├── sections.css
    │       └── theme-menu.css
    │
    ├── hooks/                            (slug dirs only when needed)
    │   ├── site/
    │   │   ├── useThemeChoice.ts         ← hooks/useThemeChoice.ts
    │   │   ├── useThemeDocumentSync.ts   ← hooks/useThemeDocumentSync.ts
    │   │   ├── useMobileHeaderNav.ts     ← hooks/useMobileHeaderNav.ts
    │   │   └── useMobileNavDismiss.ts    ← hooks/useMobileNavDismiss.ts
    │   ├── contacts/
    │   │   ├── useInquiryForm.ts         ← hooks/inquiry/useInquiryForm.ts
    │   │   ├── useInquiryFormSubmit.ts   ← hooks/inquiry/useInquiryFormSubmit.ts
    │   │   └── inquiryFormPost.ts        ← hooks/inquiry/inquiryFormPost.ts
    │   └── calculator/
    │       └── …                         ← entire hooks/calculator/** (paths unchanged under calculator/)
    │
    └── components/
        ├── atoms/                          ← components/atoms/* (all 9 files, flat)
        ├── molecules/                        ← components/molecules/* (flat + calculator/ subfolder unchanged)
        ├── organisms/
        │   ├── site/
        │   │   ├── SiteHeader.tsx          ← organisms/layout/SiteHeader.tsx
        │   │   └── SiteFooter.tsx          ← organisms/layout/SiteFooter.tsx
        │   ├── shared/
        │   │   ├── PageHero.tsx            ← organisms/shared/PageHero.tsx
        │   │   └── ProseSection.tsx        ← organisms/shared/ProseSection.tsx
        │   ├── home/
        │   │   ├── CtaBanner.tsx           ← organisms/shared/CtaBanner.tsx
        │   │   ├── Hero.tsx
        │   │   ├── ProcessSection.tsx
        │   │   ├── ProjectGallery.tsx
        │   │   ├── Testimonials.tsx
        │   │   └── TrustStrip.tsx
        │   ├── calculator/
        │   │   └── CalculatorWorkspace.tsx
        │   ├── contacts/
        │   │   ├── ContactsPageLayout.tsx
        │   │   └── InquiryForm.tsx
        │   ├── price-list/
        │   │   ├── PriceCatalogBlocks.tsx      ← organisms/pricing/PriceCatalogBlocks.tsx
        │   │   └── PriceListSiliconePanel.tsx  ← organisms/pricing/PriceListSiliconePanel.tsx
        │   ├── projects/
        │   │   └── ProjectsEmptySection.tsx
        │   └── services/
        │       └── ServicesGrid.tsx
        └── templates/
            ├── README.md                   (new — links ADR-0003; slug folders = content/)
            ├── site/
            │   └── SiteShellTemplate.tsx   ← templates/SiteShellTemplate.tsx
            ├── home/
            │   └── HomePageTemplate.tsx    ← templates/HomePageTemplate.tsx
            ├── about-us/
            │   └── AboutUsPageTemplate.tsx
            ├── calculator/
            │   └── CalculatorPageTemplate.tsx
            ├── contacts/
            │   └── ContactsPageTemplate.tsx
            ├── price-list/
            │   └── PriceListPageTemplate.tsx
            ├── privacy-policy/
            │   └── PrivacyPolicyPageTemplate.tsx
            ├── projects/
            │   └── ProjectsPageTemplate.tsx
            └── services/
                └── ServicesPageTemplate.tsx
```

### `ui/components/atoms/` (unchanged paths under `ui/`)

`Badge.tsx`, `Button.tsx`, `Container.tsx`, `NavLink.tsx`, `NumberField.tsx`, `OptionButton.tsx`, `Panel.tsx`, `ProgressBar.tsx`, `SkipLink.tsx`, `ThemeMenuIcon.tsx`

### `ui/components/molecules/` (calculator subtree unchanged)

Root: `BrandLockup.tsx`, `ContactDetails.tsx`, `EmptyState.tsx`, `inquiryCalculatorHandoffFields.tsx`, `inquiryFormContactFields.tsx`, `InquiryFormFields.tsx`, `PriceCatalogSection.tsx`, `SectionHeading.tsx`, `ServiceCard.tsx`, `ThemeMenu.tsx`

`molecules/calculator/*` — all 21 existing files stay grouped under `calculator/`.

### `ui/hooks/calculator/` (full tree — keep internal structure)

All 27 files under current `hooks/calculator/**` move as-is to `ui/hooks/calculator/**` (including `README.md`).

---

## Before Phase 1

**Repository today:** `src/site/`, `src/components/`, `app/page.tsx`, etc. — **expected** until the phase that moves them. Open product choices: [Locked decisions](#locked-decisions-do-not-reopen-during-migration) only.

**Still execute during migration (not open decisions):** docs vs code (**0** then **7**); split `marketingPages.ts` (**4**); `tests/site/**` → `tests/logic/**` (**3**); tooling paths (`logic.root`, depcruise, checks) (**1** stubs, **7** wire).

---

## Execution phases (order)

Each phase ends in **one atomic commit** with **`pnpm run check`** green. Any `git mv` in the same commit must include **all** import path updates that `tsc` and depcruise need (do not leave a broken tree between phases).

### Phase 0 — policy, documentation, and rules (no `src/` tree moves)

**Goal:** Humans and agents read **one** target architecture **before** Phase 1. No `git mv` under `src/` except optional README below.

**Placement policy (if ADR-0003 is still short):** copy the [Folder semantics](#folder-semantics-site-vs-shared-vs-slug-trees) block into ADR-0003 **or** add a single ADR amendment — same checklist item.

- [x] **ADR-0003:** ensure `site/` / `shared/` / `<slug>/` + cross-layer note matches this runbook section (amend ADR only if missing detail).
- [x] **ADR-0002:** replace “Parsers stay in `src/site/**`” with “Logic under `src/logic/**` per ADR-0003” (Data layout unchanged).
- [x] **`.cursor/rules/architecture.mdc`:** target layers — `src/logic/**`, `src/ui/**` (`components`, `hooks`, `CSS/`), `src/contracts/**`; UI must not import Logic; note code may lag until phases land.
- [x] **`TREE.md`**, **`ARCHITECTURE.md`**, **`UI-LOGIC-DATA.md`:** canonical column = ADR-0003 target; label legacy `src/site` paths as **pre-migration** where listed.
- [x] **`docs/guides/content-guide.md`**, **`docs/runbooks/add-marketing-page.md`:** Logic/UI paths → target tree + link ADR-0003.
- [x] **`AGENTS.md`**, **`docs/standards/*`** (as needed): no contradictory `src/site` as the long-term name.
- [x] **`src/components/templates/README.md`** (until Phase 5: `ui/components/templates/`) — links ADR-0003, eight slugs, `home` + `/` rewrites, placement test.
- [x] **TDD bootstrap:** [Phase 0 — TDD bootstrap](#phase-0--tdd-bootstrap-docs--first-red-tests) (manifest scaffold + first red gate tests).
- [x] **This runbook:** [Locked decisions](#locked-decisions-do-not-reopen-during-migration) reviewed; Phase 0 checklist checked off.

**Commit:** docs + rules + gate test stubs; `pnpm run check:light` once registry scripts are wired (optional until stubs land).

### Phase 1 — Home route (`app/home/`) + `next.config.ts`

- [x] `git mv src/app/page.tsx` → `src/app/home/page.tsx`; fix relative imports inside the file.
- [x] **Delete** `src/app/design/page.tsx`; remove `ui.routes["/design"]` from `project.config.json` ([Locked decisions](#locked-decisions-do-not-reopen-during-migration)).
- [x] Add `rewrites` and `redirects` in `next.config.ts` (see [Home slug and public URL `/`](#home-slug-and-public-url-)).
- [x] Update `project.config.json` `ui.routes["/"]` → `src/app/home/page.tsx`.
- [x] Smoke: production build, `/` and `/home` behavior.
- [x] Stub or implement `scripts/check-app-routes.ts` rules for `home/` (forbid root `page.tsx`; eight slugs + `api` only).

### Phase 2 — `ui/CSS/` + path aliases

- [x] `git mv src/theme` → `src/ui/CSS` (reconcile entry files: `tokens.css`, `tokens/`, `site/`).
- [x] Move `app/globals.css` → `ui/CSS/globals.css`; fix `@import`s; update `layout.tsx`.
- [x] TS paths `@/ui/*`, `@/logic/*` in `tsconfig` (keep `@/*` → `src/*`); grep-replace **`theme/`** imports only — **not** `components/` until Phase 5.
- [x] Update `scripts/css-audit/**` and `project.config.json` `ui.theme` paths.

### Phase 3 — `logic/` migration

- [x] `git mv src/site → src/logic` then subfolder moves per map (incl. `logic/home/`).
- [x] **`parsePagesData`** → `logic/shared/`; **`parseServicesData`** split to `logic/services/parseServicesData.ts`; remove monolithic `parseHomeData.ts` after split ([Locked decisions](#locked-decisions-do-not-reopen-during-migration)).
- [x] Pricing catalog stack under **`logic/shared/`** (not `contracts/`, not `logic/site/`).
- [x] Update `project.config.json` `logic.root` → `src/logic`.
- [x] Fix **all** imports: `app/**`, `tests/**`, `scripts/content-audit/**`, `scripts/check-content-layout.ts` globs.
- [x] Add `scripts/check-logic-layout.ts` + vitest contract under `tests/logic/`.

### Phase 4 — `contracts/` migration

- [x] Split `marketingPages.ts`; move inquiry types; move flat files into slug folders.
- [x] Rename `pricingPage.ts` → `price-list/priceListPage.ts`; update all imports (grep `pricingPage`).
- [x] Add `scripts/check-contracts-layout.ts`.

### Phase 5 — `ui/hooks` + `ui/components`

- [x] Move `components/**` → `ui/components/**` (organisms renames first; templates under `templates/home/`, etc.).
- [x] **`CtaBanner`** → `organisms/home/` (not `shared/`) ([Locked decisions](#locked-decisions-do-not-reopen-during-migration)).
- [x] Move `hooks/**` → `ui/hooks/**` (site + contacts split).
- [x] Update **every** consumer import (`app/**`, including `app/home/page.tsx` and `layout.tsx`) in the same commit.

### Phase 6 — `app/` shell + route gates

- [x] Refactor `layout.tsx` to shell allowlist; add `scripts/check-layout-shell.ts`.
- [x] Finish `scripts/check-template-routes.ts` + `tests/ui/templates/templateRouteContract.test.ts`.
- [x] Confirm all `app/<slug>/page.tsx` files use new `@/` or relative paths to `ui/` + `logic/`.

### Phase 7 — enforcement bundle + residual docs/tooling

- [ ] Implement full [TDD, tests, and gate discipline](#tdd-tests-and-gate-discipline): registry, coverage floor, bypass script, `check:light` order.
- [ ] Update `.dependency-cruiser.cjs`, `eslint.config.mjs`, `knip.jsonc` per [Anti-bypass matrix](#anti-bypass-matrix-implement-in-phase-7-maintain-ongoing).
- [ ] **Grep sweep:** legacy paths in docs/theme READMEs.
- [ ] Fix `scripts/content-audit/routeScope.ts`.
- [ ] Owner: `test:registry:approve` + verify CI fails without `TEST_REGISTRY_APPROVE_KEY` on test tamper.

---

## Out of scope (explicit)

| Item                          | Reason                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `content/**`                  | Frozen — complete per ADR-0002.                                                                        |
| `ui/CSS/styles/<slug>/`       | No per-slug CSS dirs in this plan — keep `ui/CSS/site/*.css` only.                                     |
| `public/**`                   | Product images policy unchanged.                                                                       |
| Implementing subpages in code | [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md); no nested routes until product adds them. |
| `app/design/`                 | **Removed in Phase 1** — see [Locked decisions](#locked-decisions-do-not-reopen-during-migration).     |

---

## Verification

After each phase: **red tests written first** → implement slice → `pnpm run test:contracts` green → `pnpm run check:light` green → owner updates test manifest when tests changed.

Final: `pnpm run check` (includes coverage floor). Layout tests: `tests/gates/`, `tests/ui/`, `tests/logic/`. See [TDD, tests, and gate discipline](#tdd-tests-and-gate-discipline).
