---
kind: standard
id: remediation-02-report-2026-11-15
title: "Remediation 02 — linting and formatting"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: agent
---

## Remediation 02 — linting and formatting (2026-11-15)

Parent orchestration only. **No git stage / commit / push.** `next dev` was
active (PID ~743560), so full `pnpm run check` / production build were **not**
run (tier 2 build deletes `.next`). Axis acceptance checks below were run by the
parent.

## 1. What changed

| File                                                             | Reason                                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `scripts/frontmatter/*` (new)                                    | Schema subset applicator, kind schema loader, two-way `related`, exemptions; folder README.                 |
| `scripts/validate-frontmatter.ts`                                | Load `docs/schemas/<kind>.schema.yaml` (else `document.schema.yaml`); optional related when `repoRoot` set. |
| `scripts/gates/frontmatter-files.ts`                             | Pass `{ repoRoot }` so tier 0 `frontmatter-file` checks related.                                            |
| `scripts/README.md`                                              | Document `scripts/frontmatter/`.                                                                            |
| `tests/gates/validateFrontmatter.test.ts`                        | Negative tests: unknown kind, decision schema, one-way related.                                             |
| `docs/templates/decision.md`                                     | Template `id` → `ADR-0000` (matches decision schema).                                                       |
| `docs/plan/calculator-four-url-greenfield.md`                    | `kind: runbook` → `standard` so `related_artefacts` is allowed.                                             |
| `tests/gates/eslintSizeLimitsContract.test.ts` (new)             | Lock all size/complexity tuples + override order vs `eslint-size-limits.md`; mutation-in-copy proof.        |
| `tests/manifest.lock.json` + `.sig`                              | Registry approve for new/changed gate tests (LINT-004 agent).                                               |
| `docs/runbooks/setup.md`                                         | EditorConfig line + optional VS Code extension.                                                             |
| `docs/standards/contributing.md`                                 | One-line EditorConfig pointer.                                                                              |
| `reports/owner-actions/008-check-frontmatter-staged-repoRoot.md` | Protected staged helper still omits `repoRoot` for related.                                                 |

**Untouched (verify-only):** `scripts/check-bypass-annotations.ts`,
`.github/workflows/quality-gate.yml`,
`docs/plan/calculator-shared-stack-optimization-plan.md`, `eslint.config.mjs`.

## 2. Records (original IDs)

### LINT-002 — Frontmatter schemas not loaded

- **Final status:** **resolved** (with residual owner action for staged helper).
- **Evidence (parent, 2026-11-15):**
  - `pnpm run check:frontmatter` → `checked 62 file(s), 0 failure(s)`.
  - `pnpm exec tsx scripts/gates/frontmatter-files.ts …` → exit 0 with
    `{ repoRoot }`.
  - Vitest `tests/gates/validateFrontmatter.test.ts` → 8 pass (unknown kind, bad
    decision id, `extraProp`, one-way related).
  - Scratch negatives: `invalid kind "not-a-kind"`; `invalid id "ADR-12"` +
    `unexpected field "extraProp"`; `has no related back to docs/a.md`.
  - No `ajv` dependency added — YAML schema subset in
    `scripts/frontmatter/applyJsonSchemaSubset.ts`.
- **Residual:** `scripts/check-frontmatter-staged.ts` still calls
  `validateFrontmatterText` without `{ repoRoot }` →
  `reports/owner-actions/008-check-frontmatter-staged-repoRoot.md`.
- **Memory:** `kb:c890b338-c18b-4ba0-aa4d-8bd2641b9e32` (runbook schema extra
  props).

### LINT-003 — bypass scan skips `tests/`

- **Final status:** **resolved** (verify only).
- **Evidence:** `scripts/check-bypass-annotations.ts:9` —
  `SCAN_ROOTS = ["src", "scripts", "tests"]`.

### LINT-004 — stronger ESLint size-cap drift guard

- **Final status:** **resolved**.
- **Evidence:** `tests/gates/eslintSizeLimitsContract.test.ts` — 4 tests pass;
  EXPECTED tuples match live `eslint.config.mjs` and `eslint-size-limits.md`;
  override order `architectureRules` → calculator fn caps → Prettier; mutation
  copy `200`→`199` fails equality (parent re-proved extract inequality without
  editing working-tree eslint).

### LINT-005 — remote CI (GitHub Actions)

- **Final status:** **resolved** (verify only; residual owner GitHub ruleset).
- **Evidence:** `.github/workflows/quality-gate.yml:43` —
  `pnpm exec tsx scripts/gates/run.ts --tier=2`.
- **Residual:** Branch protection / required check is an owner GitHub setting.
  `reports/owner-actions/003-github-quality-gate.md` is stale (workflow already
  matches).

### LINT-006 — historical calculator plan caps

- **Final status:** **resolved** (verify only).
- **Evidence:** `docs/plan/calculator-shared-stack-optimization-plan.md:5`
  `status: deprecated`; line 18 **Status: Deprecated … superseded by ADR-0001**.

### LINT-007 — EditorConfig in contributor docs

- **Final status:** **resolved**.
- **Evidence:** `rg -i editorconfig` hits in `docs/runbooks/setup.md` (body +
  optional extension) and `docs/standards/contributing.md`; frontmatter-files
  check exit 0.

## 3. Checks and tests run

| Command                                                                                                     | Result                                              | When                                  |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------- |
| `pnpm run lint:types`                                                                                       | exit 0                                              | 2026-11-15 parent                     |
| `pnpm run lint:eslint`                                                                                      | exit 0 (`--max-warnings 0`)                         | 2026-11-15 parent                     |
| `pnpm run format:check`                                                                                     | exit 0                                              | 2026-11-15 parent                     |
| `pnpm run check:tsdoc`                                                                                      | exit 0 (after property TSDoc on `JsonSchemaSubset`) | 2026-11-15 parent                     |
| `pnpm run check:frontmatter`                                                                                | exit 0 (62 files)                                   | 2026-11-15 parent                     |
| `pnpm exec tsx scripts/gates/frontmatter-files.ts` (sample md)                                              | exit 0                                              | 2026-11-15 parent                     |
| `pnpm exec vitest run tests/gates/validateFrontmatter.test.ts tests/gates/eslintSizeLimitsContract.test.ts` | 12 pass                                             | 2026-11-15 parent                     |
| `pnpm run test:registry:check`                                                                              | exit 0                                              | 2026-11-15 parent                     |
| Scratch negatives (kind / decision / one-way related)                                                       | errors as expected                                  | 2026-11-15 parent                     |
| Size-cap mutation on string copy                                                                            | extract ≠ EXPECTED                                  | 2026-11-15 parent                     |
| `pnpm run check` / `pnpm run build`                                                                         | **not run**                                         | `next dev` active; would wipe `.next` |

No production deploy and no real-browser pass claimed (tooling/docs axis).

## 4. Unresolved / uncertain

| ID                    | Status               | Reason                                 | Owner exact next step                                                                                        |
| --------------------- | -------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| LINT-002 residual     | open (helper only)   | Staged frontmatter omits `repoRoot`    | Apply `reports/owner-actions/008-check-frontmatter-staged-repoRoot.md`                                       |
| LINT-005 residual     | owner setting        | Workflow in repo; ruleset not verified | In GitHub: require `quality-gate` / tier-2 job on PRs; optionally archive stale `003-github-quality-gate.md` |
| Full `pnpm run check` | not run this session | `next dev` held `.next`                | After stopping `next dev`: `pnpm run check`                                                                  |

## 5. Regression protection

| Guard                                                            | Catches                                                                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `scripts/frontmatter` + `check:frontmatter` / `frontmatter-file` | Schema drift vs YAML; one-way `related` on full + tier 0                                    |
| `tests/gates/validateFrontmatter.test.ts`                        | Unknown kind, decision schema violations, one-way related                                   |
| `tests/gates/eslintSizeLimitsContract.test.ts`                   | Any size/complexity tuple or calculator override-order drift vs doc; mutation-in-copy fails |
| Docs EditorConfig lines                                          | Contributors see LF/indent + optional plugin                                                |

**Red proofs:** vitest negatives; parent scratch `validateFrontmatterText`
errors; size extract after `200`→`199` on a copy.

## 6. Escalations

1. **Protected:** `scripts/check-frontmatter-staged.ts` — ready-to-apply in
   `reports/owner-actions/008-check-frontmatter-staged-repoRoot.md`.
   **Recommend:** apply in the next owner safeguard pass so pre-commit related
   matches tier 0/full.
2. **GitHub ruleset** for LINT-005 — **Recommend:** mark the quality-gate
   workflow as a required status check.
3. **No new dependency:** `ajv` was **not** added (axis 09 unused). Schema
   subset is enough for current YAML schemas.
4. **Test registry:** LINT-004 agent already ran
   `TEST_REGISTRY_APPROVE_REASON="LINT-004: add eslintSizeLimitsContract gate
locking all size tuples vs eslint-size-limits.md" pnpm run
test:registry:approve`
   covering the new size-cap test; manifest includes updated
   `validateFrontmatter.test.ts` hash. Parent: `test:registry:check` OK.
