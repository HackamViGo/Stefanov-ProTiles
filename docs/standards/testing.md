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

`pnpm run test:registry:check` is part of **`check:light`** and of Husky **pre-commit** via `pnpm run check:commit` (tier 1, staged paths). The registry **freezes approved tests**: every test listed in `tests/manifest.lock.json` must still exist with the same hash. **New test files need no approval.**

| Field / artifact                       | Role                                                                                                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`                                 | Repo-relative POSIX path to the test file                                                                                                                                                   |
| `sha256`                               | SHA-256 hex digest of file bytes                                                                                                                                                            |
| `added`                                | ISO date (`YYYY-MM-DD`) when the row first entered the manifest                                                                                                                             |
| `tests/manifest.lock.json`             | Canonical inventory of approved tests (committed)                                                                                                                                           |
| `tests/manifest.lock.json.sig`         | ed25519 signature (hex) over the **committed manifest file bytes** (committed after owner approve)                                                                                          |
| `scripts/test-registry-public-key.pem` | **Public** verification key (committed, protected path). Anyone can verify; nobody can sign with it                                                                                         |
| `.USER/test-registry-private-key.pem`  | **Owner private key.** Never in repo, never readable by agents. Used only by `test:registry:approve`                                                                                        |
| `TEST_REGISTRY_PRIVATE_KEY(_FILE)`     | Optional owner-only overrides for the private key (PEM text / file path)                                                                                                                    |
| `TEST_REGISTRY_APPROVE_REASON`         | Non-interactive reason string for `test:registry:approve` (owner only)                                                                                                                      |
| `CHECK_TSDOC_ROOT`                     | Optional repo root override for `scripts/check-tsdoc.ts`                                                                                                                                    |
| `CHECK_TSDOC_PATHS`                    | Optional comma-separated paths to limit TSDoc check scope                                                                                                                                   |
| `.USER/`                               | Gitignored owner secrets; excluded from ESLint/jscpd/Prettier/IDE search and doc walks; **agent** Cursor hooks block reads/edits when enabled (`start hooks`) — ship git guard is always on |

**Check** (`pnpm run test:registry:check`):

1. Every test in the manifest must exist on disk with the same digest (missing or changed approved test → exit 1).
2. New, unregistered `*.test.ts` files are allowed; the check prints a note and passes.
3. If `.sig` is missing or empty, print a warning and exit 0 (bootstrap until owner signs).
4. If `.sig` is present, verify it with `scripts/test-registry-public-key.pem`. Missing public key or invalid signature → exit 1 (local and CI). **No secret is needed to verify.**

**Approve** (`pnpm run test:registry:approve`, owner only):

1. Requires the owner private key (`.USER/test-registry-private-key.pem` or `TEST_REGISTRY_PRIVATE_KEY`) and checks that it matches the committed public key.
2. Interactive (TTY): type `APPROVE TEST REGISTRY` and enter a short reason (stored in manifest `approval` metadata).
3. Rewrites `tests/manifest.lock.json` (registers every test currently on disk) and `tests/manifest.lock.json.sig`.
4. Runs `pnpm run check`. If it fails, the approval is **rolled back** (old manifest and signature restored) and the command exits 1. Only a green check keeps the approval; then commit both files with the test changes.

Agents may add new tests freely. They must not edit, rename or delete approved tests, must not run approve, and must not touch `.USER/`, the manifest, the `.sig` or the public key (see `.cursor/rules/test-registry-approve.mdc`). If an approved test must change, the agent stops and asks the owner.

## Layout contract gates (`tests/gates/`)

Vitest mirrors placement rules enforced by `scripts/check-*.ts`. **`check:light`** runs `pnpm run test:coverage`, which includes `tests/gates`, `tests/contracts`, `tests/logic`, `tests/ui`, `tests/hooks`, and `tests/audit`.

Run layout gates only: `vitest run tests/gates`.  
Full contract bucket: `pnpm run test:contracts`.

## Bypass annotation gate

`scripts/check-bypass-annotations.ts` fails on new `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `dependency-cruiser ignore` / `cruise ignore`, and knip ignore in **`src/`**, **`scripts/`**, and **`tests/`** outside `scripts/bypass-allowlist.json`. Each allowlist row needs a non-empty `note`; orphan rows (no matching bypass on that line) fail the gate. There is no signed approve flow for the allowlist yet — treat allowlist-only diffs as **owner-reviewed** (same trust model as a registry change before signing).
