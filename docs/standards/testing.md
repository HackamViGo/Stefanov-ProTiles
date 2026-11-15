---
kind: standard
id: testing
title: "Testing"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["tests/**", "src/**"]
related:
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../decisions/ADR-0005-nonce-csp-dynamic-rendering.md
  - eslint-size-limits.md
  - naming.md
---

## Testing

Unit and audit tests run with Vitest under `tests/`. Browser smoke runs with Playwright under `tests/e2e/` after `pnpm run build` (`pnpm run test:e2e`, also chained from `pnpm run check`).

A test file uses the source name plus `.test.ts` and lives under `tests/`. The path rule is in `naming.md`.

**Phase 7 gate:** `pnpm run test:coverage` then `tsx scripts/check-coverage-floor.ts` — enforced files in `coverage-policy.json` (today: `src/logic/**/*.ts`, `src/contracts/**/*.ts`, `scripts/check-*.ts`, `scripts/content-audit/*.ts` per excludes) must reach **75%** lines each.

## Calculator paths (Phase E — proposed, not in CI)

When enabled, scoped Vitest coverage (`v8`) on:

| Scope                                       | Proposed minimum (lines)          |
| ------------------------------------------- | --------------------------------- |
| `src/ui/hooks/calculator/**/*.ts`           | 70%                               |
| `src/ui/components/organisms/calculator/**` | 60%                               |
| `src/contracts/calculator/**`               | 80% (no regression below current) |
| `src/logic/calculator/**`                   | 70%                               |

**Exclusions (documented in Vitest config when wired):** types-only modules such as `flow/state/calculatorFlowTypes.ts` and `calculatorWorkspaceBodyTypes.ts`.

**Script (future):** `pnpm run test:coverage:calculator` — fails CI only after Phase E lands; see [calculator-shared-stack-optimization-checklist.md](../plan/calculator-shared-stack-optimization-checklist.md).

Policy: [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).

## Test registry (owner-approved manifest)

`pnpm run test:registry:check` is part of **`check:light`** and of Husky **pre-commit** via `pnpm run check:commit` (tier 1, staged paths). Every file matching `tests/**/*.test.ts` must appear in `tests/manifest.lock.json` before merge.

| Field / artifact                 | Role                                                                                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`                           | Repo-relative POSIX path to the test file                                                                                                                                                   |
| `sha256`                         | SHA-256 hex digest of file bytes                                                                                                                                                            |
| `added`                          | ISO date (`YYYY-MM-DD`) when the row first entered the manifest                                                                                                                             |
| `tests/manifest.lock.json`       | Canonical inventory (committed)                                                                                                                                                             |
| `tests/manifest.lock.json.sig`   | HMAC-SHA256 hex over the **committed manifest file bytes** (committed after owner approve)                                                                                                  |
| `TEST_REGISTRY_APPROVE_KEY`      | **Not in repo.** Export in env, or read from gitignored `.USER/test-registry-approve-key.txt` (default for registry scripts)                                                                |
| `TEST_REGISTRY_APPROVE_KEY_FILE` | Optional override path for the approve key file (default `.USER/test-registry-approve-key.txt` in `check-test-registry.ts`)                                                                 |
| `TEST_REGISTRY_APPROVE_REASON`   | Non-interactive reason string for `test:registry:approve`                                                                                                                                   |
| `CHECK_TSDOC_ROOT`               | Optional repo root override for `scripts/check-tsdoc.ts`                                                                                                                                    |
| `CHECK_TSDOC_PATHS`              | Optional comma-separated paths to limit TSDoc check scope                                                                                                                                   |
| `.USER/`                         | Gitignored owner secrets; excluded from ESLint/jscpd/Prettier/IDE search and doc walks; **agent** Cursor hooks block reads/edits when enabled (`start hooks`) — ship git guard is always on |

**Check** (`pnpm run test:registry:check`):

1. Hash every test file on disk and compare to the manifest (missing, extra, or changed digest → exit 1).
2. If `.sig` is missing or empty, print a warning and exit 0 when the manifest matches disk (bootstrap until owner signs).
3. If `.sig` is present, the approve key **must** be available (`TEST_REGISTRY_APPROVE_KEY` or `.USER/test-registry-approve-key.txt`). Missing key → exit 1 (local and CI).
4. With the key present, recompute HMAC over manifest bytes and fail on mismatch.

**Approve** (`pnpm run test:registry:approve`):

1. Requires `TEST_REGISTRY_APPROVE_KEY` in the environment **or** `.USER/test-registry-approve-key.txt` (same resolver as `test:registry:check`).
2. Interactive (TTY): type `APPROVE TEST REGISTRY` and enter a short reason (stored in manifest `approval` metadata).
3. Non-interactive (preferred for agents): set only `TEST_REGISTRY_APPROVE_REASON`; the script reads the default key file — do **not** read `.USER/` or paste the key into the shell.
4. Rewrites `tests/manifest.lock.json` and `tests/manifest.lock.json.sig`; commit both in the same change as any test edits.

Agents must not touch `.USER/`. When a registry/hook failure requires approve, they may run the non-interactive command and must disclose the reason plus every added/changed `tests/**/*.test.ts` in chat (see `.cursor/rules/test-registry-approve.mdc`). Do not hand-edit the manifest or `.sig`. Inventory drift still fails `check:light`. When `.sig` exists, a missing approve key or HMAC mismatch fails the check everywhere (local gates and CI). Keep the GitHub Actions secret `TEST_REGISTRY_APPROVE_KEY` identical to the local approve key.

## Layout contract gates (`tests/gates/`)

Vitest mirrors placement rules enforced by `scripts/check-*.ts`. **`check:light`** runs `pnpm run test:coverage`, which includes `tests/gates`, `tests/contracts`, `tests/logic`, `tests/ui`, `tests/hooks`, and `tests/audit`.

Run layout gates only: `vitest run tests/gates`.  
Full contract bucket: `pnpm run test:contracts`.

## Bypass annotation gate

`scripts/check-bypass-annotations.ts` fails on new `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `dependency-cruiser ignore` / `cruise ignore`, and knip ignore in **`src/`**, **`scripts/`**, and **`tests/`** outside `scripts/bypass-allowlist.json`. Each allowlist row needs a non-empty `note`; orphan rows (no matching bypass on that line) fail the gate. There is no signed approve flow for the allowlist yet — treat allowlist-only diffs as **owner-reviewed** (same trust model as a registry change before signing).
