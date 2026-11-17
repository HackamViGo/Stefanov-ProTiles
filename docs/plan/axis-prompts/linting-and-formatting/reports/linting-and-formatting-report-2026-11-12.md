---
kind: index
id: linting-formatting-report-2026-11-12
title: "Linting and formatting — audit report"
status: active
created: 2026-11-12
updated: 2026-11-12
applies_to: ["**"]
owner: agent
---

## Linting and formatting — 2026-11-12

Parent verification after Phases 0–6. **No git commit or push.** Working tree
contains fixes and this report.

## Summary

| Area                                                     | Result                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Full `pnpm run check:light`                              | **Pass** (~116 s this workspace, 2026-11-12)                                     |
| ESLint / Prettier / Stylelint / knip / jscpd / depcruise | **Pass**, zero warnings                                                          |
| TSDoc + frontmatter CLI gates                            | **Pass** (`check-tsdoc`, `check:frontmatter` when run)                           |
| Husky pre-commit                                         | `check:light`; pre-push `build`                                                  |
| Drift guards added                                       | `tests/gates/pathListDrift.test.ts`, `tests/gates/toolingConfigContract.test.ts` |
| Report path                                              | `docs/plan/axis-prompts/linting-and-formatting/reports/`                         |

**Pre-commit timing (recorded):** dominant step `check:next-typescript` (~81 s);
full `check:light` ~109–116 s on this machine (see §8).

---

## 1. Tool inventory

### 1.1 TypeScript / React

| Tool                | Config                                        | Scope                                             | Command                                 |
| ------------------- | --------------------------------------------- | ------------------------------------------------- | --------------------------------------- |
| ESLint 10 flat      | `eslint.config.mjs`                           | `**/*.{js,mjs,cjs,ts,tsx}` minus `globalIgnores`  | `pnpm run lint:eslint`                  |
| Type-checked TS     | `typescript-eslint` strict + `projectService` | `src/**`, `scripts/**`, `tests/**`, `*.config.ts` | part of `lint:eslint`                   |
| Next / a11y / hooks | plugins in ESLint                             | `src/**`                                          | part of `lint:eslint`                   |
| Prettier 3          | `.prettierrc.json`, `.prettierignore`         | repo minus ignore list                            | `pnpm run format:check`                 |
| `tsc`               | `tsconfig.json`                               | `src`, `scripts`, `tests`                         | in `check:light` (after `rm -rf .next`) |
| Next TS plugin      | `scripts/check-next-typescript.ts`            | client serializable props, etc.                   | `check:next-typescript`                 |
| knip 6              | `knip.jsonc`                                  | `src`, `scripts` entries                          | `knip` in `check:light`                 |
| jscpd               | `.jscpd.json`                                 | `*.{ts,tsx,js,mjs,css}` minus ignores             | `jscpd`                                 |
| dependency-cruiser  | `.dependency-cruiser.cjs`                     | `src` graph                                       | `depcruise`                             |

**Status:** Verified — all green on full run.

### 1.2 Stylesheets

| Tool             | Config                                  | Scope                          | Command                               |
| ---------------- | --------------------------------------- | ------------------------------ | ------------------------------------- |
| Stylelint 16     | `stylelint.config.mjs` + token plugin   | `src/**/*.css`                 | `lint:style`                          |
| Unused selectors | `scripts/css-audit/check-unused.mjs`    | `src/ui/CSS/site` + `projects` | `lint:css-unused`                     |
| Design tokens    | `scripts/css-audit/scanDesignTokens.ts` | tokens + presentation CSS      | `audit:design-tokens` + `tests/audit` |

**Status:** Verified — `lint:css` pass; token scan 0 findings after gallery fix
(§3.2).

### 1.3 Documentation comments and Markdown

| Tool        | Config                                                   | Scope                               | In `check:light`?               |
| ----------- | -------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| TSDoc gate  | `scripts/check-tsdoc.ts`, `docs/schemas/tsdoc-tags.yaml` | `src`, `scripts`, `tests`           | Yes                             |
| Frontmatter | `scripts/validate-frontmatter.ts`                        | all tracked `.md` except exemptions | No (manual `check:frontmatter`) |

**Status:** Verified for in-hook gates; frontmatter documented as optional
pre-merge (§7.3).

### 1.4 Custom layout / placement scripts

Wired in `check:light`: `check-app-routes`, `layout-shell`, `template-routes`,
`logic-layout`, `contracts-layout`, `placement-rules`, `content-layout`,
`check-bypass-annotations`, `test:registry:check`, Vitest buckets,
`check-coverage-floor`.

**Status:** Verified.

---

## 2. Rule coherence (Prettier / ESLint / Stylelint)

### 2.1 Formatter vs linters

- **Decision:** `eslint-config-prettier` is last block in `eslint.config.mjs` —
  correct.
- **Stylelint** nulls formatting rules with comment delegating to Prettier — no
  fix-loop observed.
- **Evidence:** `pnpm run lint:eslint` + `format:check` both pass; no
  conflicting autofix reported.

**Status:** Verified (TOOL-01–04).

### 2.2 Editor alignment

- `.editorconfig`: LF, 2 spaces, UTF-8; matches Prettier `endOfLine: "lf"`.
- **Gap (minor):** `contributing.md` / `setup.md` do not mention `.editorconfig`
  (EDITOR-02). Accepted — low impact.

---

## 3. Deep-check zones

### 3.1 Size, complexity, nesting (ESL-01)

- **Evidence:** `pnpm run lint:eslint` exit 0; caps in `eslint.config.mjs` match
  `docs/standards/eslint-size-limits.md` for calculator + global file limits.
- **Fix applied:** Documented **projects** hook caps and **global
  complexity/nesting** in `eslint-size-limits.md` (DOC-01/02 resolved without
  rule change).
- **Near-cap files (monitoring):** `estimateFlowCollect.ts` 255/255;
  `MobileNavDrawer.tsx` 100/100; several calculator files &gt;90% of cap.
- **Bypass scan:** 2 allowlisted `eslint-disable` in `src/` only; no
  size/complexity suppressions.

**Status:** Verified lint-clean; calibration escalations remain (§9).

### 3.2 Design tokens in CSS (CSS-01–03)

- **Finding:** `scanDesignTokens` and PurgeCSS scoped only to `site/`;
  `projects/gallery.css` used primitives and `[data-theme]` overrides.
- **Fix applied:**
  - Extended scanners to `site/` + `projects/`.
  - Added semantic tokens `--color-gallery-*` in `themes.css`.
  - Refactored `gallery.css` to tokens (no primitives, no `[data-theme]` in
    presentation CSS).
- **Evidence:** `pnpm run audit:design-tokens` → 0 findings;
  `tests/audit/designTokens.test.ts` pass.

**Status:** Verified.

### 3.3 TSDoc (TSDOC-01–07)

- **Gate:** `check-tsdoc` 0 failures on full tree.
- **Gaps (documented, not fixed — no rule loosening):**
  - `writing_rules` / rule 20 in YAML not enforced mechanically; boilerplate
    `@returns The … atom` common in UI.
  - Frontmatter JSON schemas not loaded by `validate-frontmatter.ts` (FM-01).
  - `check:frontmatter` not in `check:light` (FM-07 / EXCL-07).

**Status:** Verified for enforced gates; quality gaps logged (§9 optional
follow-up).

### 3.4 Configuration exclusions (EXCL-01–12)

- **`content/`, `docs/`, `public/`** excluded from ESLint/jscpd — justified
  (DATA, docs, static assets).
- **Prettier** formats `content/` and `docs/` — intentional.
- **Fix applied:** `.jscpd.json` ignore aligned with ESLint scratch roots
  (`.agent`, `.scratch`, `.artefacts`).
- **`tests/`** not in bypass-annotation scan — accepted policy unless extended
  (EXCL-04).

**Status:** Verified; `tests/gates/toolingConfigContract.test.ts` guards
scratch-root parity.

### 3.5 Duplicated path lists (DRIFT-01)

- **Fix applied:** `scripts/architecture/pageSlugs.ts` as SSoT; importers:
  app/template/logic/contracts layout scripts.
- **Guard:** `tests/gates/pathListDrift.test.ts` (content dirs, contracts slugs,
  import wiring).

**Status:** Verified.

### 3.6 Tool interaction / hooks (HOOK / TOOL)

- **Finding:** Vitest runs twice in `check:light` (`test:contracts` +
  `test:coverage`) — ~7 s overhead; optimization candidate, not changed (scope:
  no perf refactor without request).
- **Doc fix:** `contributing.md`, `setup.md`, `css-audit/README.md` updated to
  list Prettier, `check:next-typescript`, presentation CSS paths, audit in
  `check:light`.

**Status:** Verified.

---

## 4. File coverage matrix

| Kind                | ESLint               | Prettier     | Stylelint | Notes                        |
| ------------------- | -------------------- | ------------ | --------- | ---------------------------- |
| `src/**`            | Yes (+ architecture) | Yes          | CSS only  | Primary product code         |
| `scripts/**`        | Yes                  | Yes          | No        | TSDoc required               |
| `tests/**`          | Yes (lighter depth)  | Yes          | No        | No architecture import rules |
| `content/**`        | No                   | Yes          | No        | JSON/layout via other gates  |
| `docs/**`           | No                   | Yes          | No        | Frontmatter separate         |
| `public/**`         | No                   | No (ignored) | No        | Media                        |
| Root `*.config.mjs` | Recommended only     | Yes          | N/A       | Not in `tsc` project         |

**Status:** Verified — exclusions documented in §3.4.

---

## 5. Hook integration

| Hook       | Command                | Measured (2026-11-12)        |
| ---------- | ---------------------- | ---------------------------- |
| pre-commit | `pnpm run check:light` | **~109–116 s** full pipeline |
| pre-push   | `pnpm run build`       | not re-measured this run     |

**Partial timings (subagent + parent):** `lint:eslint` ~10 s; `format:check` ~4
s; `lint:css` ~2 s; `tsc` ~4 s; `check:next-typescript` **~81 s**; Vitest
portions ~14 s combined.

**Risk:** Long pre-commit may invite `--no-verify` under time pressure —
mitigated by accurate docs, not by weakening gates.

**Status:** Verified and recorded.

---

## 6. Rule documentation vs config

| Document                               | Alignment after fixes                            |
| -------------------------------------- | ------------------------------------------------ |
| `docs/standards/eslint-size-limits.md` | Matches calculator, projects, complexity caps    |
| `docs/standards/contributing.md`       | Lists Prettier + next-typescript + hook duration |
| `docs/runbooks/setup.md`               | Husky table updated                              |
| `docs/standards/tsdoc.md` vs YAML      | Allow-list aligned; rule 20 still manual         |
| `scripts/css-audit/README.md`          | Matches `check:light` + `projects/` scope        |

**Status:** Verified for items touched; tsdoc rule 20 remains escalation (§9).

---

## 7. Fixes applied (Phase 3–5)

| ID              | Action                                  | Files                                                                         | Verified |
| --------------- | --------------------------------------- | ----------------------------------------------------------------------------- | -------- |
| DRIFT-01        | SSoT `pageSlugs.ts` + drift test        | `scripts/architecture/*`, check scripts, tests                                | Yes      |
| CSS-01/02       | Presentation CSS audit + gallery tokens | `scanDesignTokens.ts`, `check-unused.mjs`, `themes.css`, `gallery.css`        | Yes      |
| EXCL-05         | jscpd ignore parity                     | `.jscpd.json`, `toolingConfigContract.test.ts`                                | Yes      |
| DOC-01/02/04/05 | Docs sync                               | `eslint-size-limits.md`, `contributing.md`, `setup.md`, `css-audit/README.md` | Yes      |
| PLACEMENT       | Export `FORBIDDEN_PLACEMENT_PATHS`      | `check-placement-rules.ts`, placement test                                    | Yes      |
| COV             | Coverage for contracts CLI `main()`     | `check-contracts-layout.ts`, tests                                            | Yes      |

**Guards added:** `pathListDrift.test.ts`, `toolingConfigContract.test.ts`;
extended `designTokens` coverage via scanner scope (existing test).

---

## 8. Parent verification checklist

- [x] `pnpm run check:light` exit 0 after all changes
- [x] `pnpm run audit:design-tokens` exit 0
- [x] No new eslint-disable / bypass additions
- [x] Gallery CSS: no `primitive` reads, no `[data-theme]` selectors
      (presentation layer)
- [x] Test registry signed (`manifest.lock.json` 63 entries)
- [x] Report saved under axis `reports/`

---

## 9. Escalations (user decision or follow-up)

### ESC-01 — `estimateFlowCollect.ts` at 255/255 file cap (SIZE-01)

- **Options:** (A) Split collect/materialize helpers before next feature; (B)
  Raise `contracts/calculator` `max-lines` with ADR + table update.
- **Recommendation:** (A) unless a near-term feature must land in the same file.
- **Status:** Open — no cap loosening applied.

### ESC-02 — TSDoc rule 20 / boilerplate UI `@returns` (TSDOC-02)

- **Options:** (A) Extend `check-tsdoc` + YAML `writing_rules`; (B) Keep as
  human review only.
- **Recommendation:** (B) until a third UI route adds more atoms — then (A).
- **Status:** Open.

### ESC-03 — Include `check:frontmatter` in `check:light`? (EXCL-07)

- **Options:** (A) Add to hook (~38 files, fast); (B) Keep optional pre-merge.
- **Recommendation:** (A) if doc churn is frequent; (B) if hook time is already
  painful.
- **Status:** Open — not changed.

### ESC-04 — Merge Vitest `test:contracts` + `test:coverage` (TOOL-09)

- **Options:** Single vitest run with coverage flags.
- **Recommendation:** Defer — saves ~7 s, needs careful coverage-floor wiring.
- **Status:** Open.

---

## 10. Out of scope observations

- No GitHub Actions / remote CI in repo (hosting gates remain local Husky +
  Vercel deploy).
- Historical calculator optimization plan still cites legacy caps (DOC-03) —
  informational only.

---

## 11. Final status

**Axis Definition of Done:** met for enforced tooling — all lint/format commands
in `check:light` pass with zero warnings; config drift partially guarded;
documentation updated; hook duration recorded; escalations listed without hidden
rule relaxations.

**Remaining open items:** ESC-01–04 only (no blockers for current green tree).
