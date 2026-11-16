---
kind: index
id: dead-code-and-duplication-report-2026-11-12
title: "Dead code and duplication — audit report"
status: active
created: 2026-11-12
updated: 2026-11-13
owner: agent
applies_to:
  [
    "knip.jsonc",
    ".jscpd.json",
    "scripts/css-audit/",
    "scripts/content-audit/",
    "src/contracts/calculator/",
    "content/",
    "public/media/",
  ]
---

## Dead code and duplication — 2026-11-12

Parent agent: Phases 0–6 axis audit. Parallel audit slices; fixes without gate
weakening; parent-verified `pnpm run check` (exit 0).

## Executive summary

- **Knip:** Removed `ignoreIssues` for `src/contracts/calculator/**`; cleared
  six false-positive **exports** by making symbols file-local. **Verified**
  green knip in `check:light`.
- **Content:** Removed orphan calculator hero block from `page-hero.json`, dead
  `path` / `calculatorBranch` on service detail JSON, and aligned content-audit
  hero keys with `parsePagesData`.
- **CSS:** Removed dead `.button--text[aria-disabled="true"]` rule; fixed stale
  ownership table in `tokens/README.md`.
- **Guards:** `tests/gates/toolingConfigContract.test.ts` (no knip
  suppressions); `tests/audit/pageHeroDataContract.test.ts` (hero key parity).
- **Duplication (jscpd):** **0 clones** at configured thresholds; near-duplicate
  `assertRecord` boilerplate **deferred** (ADR sizing).
- **Open:** PurgeCSS greedy safelist blind spot; unreferenced `public/media/`
  assets (report only); catalog metadata fields; projects hero copy in JSON but
  not rendered; documentation archive drift.

## 1. Detector ignores and configuration

| ID               | Severity | Summary                                                                          | Decision / status                                                   |
| ---------------- | -------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| DEAD-DET-001     | Med      | Stale axis reports referenced removed knip `ignoreIssues`                        | **Open** — doc-only in other reports; live config fixed             |
| DEAD-DET-003     | Info     | `knip.jsonc` `ignore: []`                                                        | **Verified**                                                        |
| DEAD-DET-005     | Low      | jscpd `minLines` 8 / `minTokens` 70 floor                                        | **Open** — accepted industry floor; document in testing.md optional |
| DEAD-DET-006     | Low      | jscpd ignores `content/`, `docs/`, `public/`                                     | **Verified** — intentional                                          |
| DEAD-DET-008     | Med      | `toolingConfigContract` only checks scratch roots for jscpd                      | **Open** — extend optional                                          |
| DEAD-DET-009     | Med      | No knip contract test                                                            | **Fixed** — `toolingConfigContract.test.ts`                         |
| DEAD-DET-010     | Med      | PurgeCSS greedy safelist hides unused rules under `calculator-`, `button-`, etc. | **Open** — needs policy (see Escalations)                           |
| DEAD-DET-011     | Med      | Unused CSS scan scoped to `site/` + `projects/` presentation                     | **Open** — tokens covered by design-token scan                      |
| DEAD-DET-015     | Med      | depcruise `no-orphans` exempts `src/contracts/`                                  | **Open** — knip complements; no gate change                         |
| DEAD-GEN-001–006 | High     | Six calculator contract exports unused by import graph                           | **Fixed** — file-local symbols                                      |

## 2. Styles and unused CSS

| ID             | Severity | Summary                                                   | Decision / status                 |
| -------------- | -------- | --------------------------------------------------------- | --------------------------------- |
| DEAD-STYLE-001 | High     | Greedy safelist → FN for presentation CSS                 | **Open** — escalation             |
| DEAD-STYLE-002 | Low      | `aria-disabled` branch on `.button--text` unused          | **Fixed** — removed selector      |
| DEAD-STYLE-003 | Med      | Dynamic `className` needs extractors, not prefix safelist | **Open** — tied to DEAD-STYLE-001 |
| DEAD-STYLE-004 | Med      | CSS ownership scan only footer `@media` rule              | **Open** — expand optional        |
| DEAD-STYLE-005 | Low      | `tokens/README.md` wrong organism paths / CategoryIcon    | **Fixed** — table updated         |

## 3. Content data never consumed

| ID            | Severity | Summary                                                  | Decision / status                                                      |
| ------------- | -------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| DEAD-DATA-001 | Low      | `vatStatus`, `effectiveFrom` in `list-of-prices.json`    | **Resolved** — keep in JSON; wire UI/loader later (owner 2026-11-12)   |
| DEAD-DATA-002 | Med      | Orphan `calculator` block in `page-hero.json`            | **Fixed** — removed; hero in `calculator-page.json`                    |
| DEAD-DATA-003 | Low–Med  | `projects` hero copy in JSON not rendered on `/projects` | **Open** — only `emptyMessage` used; trim or wire later                |
| DEAD-DATA-004 | Low      | `path` on service detail JSON                            | **Fixed** — removed from four files                                    |
| DEAD-DATA-005 | Low      | `calculatorBranch` on service detail JSON                | **Fixed** — removed                                                    |
| —             | Med      | Audit drift: hero vs documentTitles for calculator       | **Fixed** — `PAGE_HERO_ROUTE_KEYS` split in `scanContentReferences.ts` |

## 4. Calculator cross-branch duplication

| ID                | Severity | Summary                                                                 | Decision / status                           |
| ----------------- | -------- | ----------------------------------------------------------------------- | ------------------------------------------- |
| DEAD-CALC-001–006 | —        | Knip unused exports (false positives)                                   | **Fixed** — see §1                          |
| DEAD-CALC-007     | Med      | Dual `estimateFlow` → `mapEstimateViewModel` wrappers (logic vs client) | **Open** — intentional split; record reason |
| DEAD-CALC-008     | Low      | jscpd clone in two calculator hooks                                     | **Open** — below gate threshold             |
| DEAD-CALC-010     | Low      | Duplicate `CatalogUnit` union in `pricingTypes.ts`                      | **Open** — consolidate optional             |
| DEAD-CALC-011     | Low      | Inline `group` union vs `EstimateLineGroup`                             | **Open** — both file-local after fix        |

## 5. Near-duplicate modules

| ID           | Severity | Summary                                     | Decision / status                                     |
| ------------ | -------- | ------------------------------------------- | ----------------------------------------------------- |
| DEAD-MOD-001 | Med      | 15× local `assertRecord`                    | **Deferred** — ADR file sizing; no jscpd fail at gate |
| DEAD-MOD-004 | Low      | Six similar hero loaders                    | **Deferred** — readability                            |
| DEAD-MOD-005 | Low      | `parsePriceListPageData` inside loader file | **Deferred** — convention only                        |
| DEAD-MOD-006 | Low      | `mapProjectItems` / `mapServiceItems` clone | **Deferred** — optional extract                       |

## 6. Unreferenced media (not removed)

| ID                 | Path                                      | Notes                                  |
| ------------------ | ----------------------------------------- | -------------------------------------- |
| DEAD-MEDIA-001     | `public/media/about-us/tiler-at-work.png` | No content/UI reference                |
| DEAD-MEDIA-002–006 | `public/media/service-*.jpg` (five files) | Post-AVIF orphans; overlap HYGIENE-001 |
| DEAD-MEDIA-007     | `public/media/stylbishte.jpeg`            | No reference                           |

**Policy:** Listed for owner; **no delete/move** per project rules.

## 7. Documentation and plans

| ID               | Severity | Summary                                                     | Decision / status                           |
| ---------------- | -------- | ----------------------------------------------------------- | ------------------------------------------- |
| DEAD-DOC-001     | Med      | HYGIENE-003 vs resolved comment in MASTER backlog           | **Open** — owner reconcile                  |
| DEAD-DOC-002     | Med      | `related:` frontmatter → gitignored archive                 | **Open**                                    |
| DEAD-DOC-004     | High     | Superpowers plan pre-migration / calculator 404             | **Partial** — `status: deprecated` + banner |
| DEAD-DOC-005–016 | Low–Med  | Deprecated calculator plans, index gaps, runbook kind drift | **Open** — out of axis fix wave             |

## 8. General dead code (dependencies, scripts)

| ID               | Summary                                     | Status                           |
| ---------------- | ------------------------------------------- | -------------------------------- |
| DEAD-GEN-007     | Knip green after export fix                 | **Verified**                     |
| DEAD-GEN-010     | No unused files/deps                        | **Verified**                     |
| DEAD-GEN-011–012 | `typecheck`, `arch` script aliases          | **Open** — hygiene optional      |
| DEAD-GEN-017     | `test:tsdoc` outside `test:coverage` bucket | **Open** — CLI gate covers tsdoc |

## Escalations

### ESC-DEAD-001 — `list-of-prices.json` metadata

- **Fields:** `vatStatus`, `effectiveFrom`
- **Owner (2026-11-12):** Да — `vatStatus` описва ДДС режима (днес
  `"included"`), `effectiveFrom` — от кога важи тарифата (`"2026-10-27"`). **И
  двете остават в JSON** за по-късен етап; **няма** UI/loader употреба засега.
  Не махаме; knip/content одитът ги третира като резервирани ключове (parser ги
  игнорира умишлено).
- **Status:** **Resolved** — keep, future wire-up

### ESC-DEAD-002 — PurgeCSS greedy safelist

- **Options:** (A) Keep safelist (status quo, dead CSS risk); (B) Replace with
  TS-derived class extractors; (C) Narrow safelist + accept occasional FP fixes
- **Recommendation:** (B) phased for calculator + buttons only
- **Status:** Unanswered

### ESC-DEAD-003 — Unreferenced `public/media/` files

- **Owner (2026-11-12):** Без промени, докато не се провери дали **ADR-0004
  (само AVIF в repo)** още важи спрямо `next/image` (автоматична
  оптимизация/конверсия при подаване на JPG и др.). ADR **не** се отменя преди
  тази проверка. Orphan JPEG/PNG в §6 остават на място.
- **Status:** **Deferred** — owner verification pending

## Regression protection added this run

| Guard                                       | Purpose                                                           |
| ------------------------------------------- | ----------------------------------------------------------------- |
| `tests/gates/toolingConfigContract.test.ts` | Blocks reintroduction of knip `ignoreIssues` / non-empty `ignore` |
| `tests/audit/pageHeroDataContract.test.ts`  | `page-hero.json` keys == `parsePagesData` routes                  |
| `scanContentReferences.ts`                  | `PAGE_HERO_ROUTE_KEYS` excludes calculator (separate data file)   |

## Verification

| Check                      | Result                                       |
| -------------------------- | -------------------------------------------- |
| `pnpm run lint:knip`       | exit 0                                       |
| `pnpm run lint:dup`        | 0 clones                                     |
| `pnpm run lint:css-unused` | no unused selectors (greedy safelist caveat) |
| `pnpm run audit:localize`  | OK                                           |
| `pnpm run check`           | exit 0 (parent inspected)                    |

## Out of scope observations

- Next.js Turbopack warning on dynamic `readContentJson` path tracing (build
  only).
- `MASTER_PROJECT_AUDIT_BACKLOG.md` HYGIENE-003 narrative vs comment
  (DEAD-DOC-001).

## Final status summary

| Area                         | Done                      | Open / escalated                      |
| ---------------------------- | ------------------------- | ------------------------------------- |
| Knip calculator suppressions | Removed + exports fixed   | —                                     |
| Content dead keys            | 4 fixes + audit alignment | DEAD-DATA-003; metadata wire-up later |
| CSS dead rule                | Fixed                     | ESC-DEAD-002 (safelist)               |
| Duplication consolidation    | None required at gate     | DEAD-MOD-\* deferred                  |
| Media                        | Reported §6               | ESC-DEAD-003                          |
| Documentation                | Superpowers deprecated    | DEAD-DOC-\* mostly open               |

## Carry-over — недовършено след оста (2026-11-13)

Пълен източник: ID-тата по-горе + `MASTER_PROJECT_AUDIT_BACKLOG.md` (`DEAD-*`).

### Изисква твоето решение / проверка

| ID                | Какво остава                                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ESC-DEAD-002**  | **PurgeCSS greedy safelist** (`/^calculator-/`, `/^button/`, …) — gate не хваща мъртъв CSS под тези префикси. Избор: запазване, extractors от TS unions, или по-тесен safelist.     |
| **ESC-DEAD-003**  | **7 не-referenced файла** в `public/media/` (§6). **Без delete/move**, докато не провериш дали ADR-0004 (AVIF-only в repo) още важи спрямо `next/image`. Свързано: **HYGIENE-001**. |
| **DEAD-DATA-003** | Hero copy за `/projects` в `page-hero.json` се парсва, но страницата показва само `emptyMessage` — махни излишния copy или вържи PageHero.                                          |

### Продукт / съдържание (планирано, не „бъг“)

| ID                           | Какво остава                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| **DEAD-DATA-001** (resolved) | `vatStatus`, `effectiveFrom` — **останат в JSON**; когато дойде price-list/calculator етап: loader + UI. |

### Технически дълг (по избор; gate минава)

| ID                           | Какво остава                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **DEAD-STYLE-001/003**       | Safelist + динамични `className` — виж ESC-DEAD-002.                                                                |
| **DEAD-STYLE-004**           | Разшири CSS ownership scan извън footer `@media`.                                                                   |
| **DEAD-DET-001**             | Синхронизирай споменаванията на knip `ignoreIssues` в други axis reports.                                           |
| **DEAD-DET-005/008**         | Документирай jscpd прагове; по-широк contract eslint↔jscpd ignores.                                                 |
| **DEAD-DET-011/015**         | Документирай PurgeCSS обхват; depcruise exemption за `src/contracts/`.                                              |
| **DEAD-CALC-007–011**        | Дублиран estimate wrapper; hook clone; `CatalogUnit` в logic vs contracts; group union.                             |
| **DEAD-MOD-001/004/005/006** | Споделен `assertRecord`, hero loaders, price-list parser място, `mapCatalogItems`.                                  |
| **DEAD-DOC-001–016**         | Archive `related:`, HYGIENE-003 reconcile, deprecated calculator plans, `docs/README` ADR индекс, runbook `kind`, … |
| **DEAD-GEN-011/012/017**     | Почистване дублиращи npm scripts (`typecheck`, `arch`); `test:tsdoc` в coverage bucket.                             |

### Намерено, но извън този run (без промяна)

- Gate **parser ↔ JSON shape** за произволни ключове в content (освен strict
  manifests).
- Консолидация **DEAD-MOD-\*** под jscpd gate (min 8 lines) — нарочно под прага.
