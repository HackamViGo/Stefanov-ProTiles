---
kind: report
id: strict-guardrails-22-attempt-2-2026-11-16
title: "Strict guardrails 22 — attempt 2 execution report"
status: active
created: 2026-11-16
updated: 2026-11-16
owner: agent
---

## Strict guardrails 22 — attempt 2

Worktree: `/tmp/wt-attempt-2` on `guardrails/attempt-2` from clean base
`b6366eb` (independent clone; not the dirty main folder). Attempt-1 preserved
at `/tmp/wt-attempt-1` with `garbage/attempt-1` → `077d758`.

## Attempt-1 lessons applied

1. **Approve cycle:** `test:registry:approve` writes lock+sig then embeds full
   `pnpm run check` and **rolls back** on any failure. Do not edit locked
   `*.test.ts` until other gates pass in isolation; prefer **new** test files
   (unregistered allowed).
2. **pathListDrift / shared:** do **not** widen locked `CONTRACTS_SLUG_DIRS` —
   use `CONTRACTS_EXTRA_ROOT_DIRS = ["shared"]` + new
   `contractsExtraRootDirs.test.ts` (breaks chicken-and-egg without hand-edit).
3. **node_modules:** symlink/hardlink to another tree breaks Turbopack
   (`Could not find the Next.js package`) — real `pnpm install` in the
   attempt-2 clone before approve/build.
4. Re-apply proven attempt-1 gate work deliberately; do not copy broken
   `manifest.lock.json` / `.sig`.

## Baseline (`/tmp/baseline.json` from `b6366eb`)

- Manifest / `tests/**/*.test.ts`: **97 → 111** files, **341 → 395** it,
  **696 → 827** expect, skip/only **0**.
- Plus `tests/e2e/*.spec.ts` (**4** files, **12** it, **36** expect):
  **101 → 115** files, **353 → 407** it, **732 → 863** expect.
- Baseline JSON quoted **101 / 350 / 732** (e2e-inclusive files; it count
  off-by-three vs re-count). `test:registry:approve` wrote **111** manifest
  entries (vitest only).

## DEFAULTED decisions (same as attempt 1)

1. jscpd **3/60/0** — owner lock; agent did not weaken `.jscpd.json`.
2. Knip entry left wide after narrow measure; restored full issue-type surface
   (no partial `include` weakening); `project` widened with `*.config.ts` only.
3. GitHub protection: separate script; distinct 401/403/404/network; not in
   `check`/Husky/Vercel.
4. Ship guard: no `pnpm run check` substring exception; covers `--prod`,
   `--force`, `--target=production`, promote/redeploy, `npx`/`pnpm dlx`.
5. commitlint types: `test|ci|build|perf|revert` + Merge/Revert/Dependabot.
   **Fix (attempt-2-fix):** remove `/^checkpoint\b/i` ignore — it was not
   DEFAULTED and kept `check:commitlint` green on 7 checkpoint commits.
6. actionlint: linux amd64 only + sha.
7. Safeguard copy: deny read+change; `safeguardDenialCopy.test.ts`.
8. LINT-002…007 backlog timestamps left as resolved; ESC-04 owner text only.
9. MD013 nested `{tables,code_blocks,headings:false}` locked in contract.
10. Frontmatter/bypass/secrets: `git ls-files` only.
11. Markdown wrap for historical MD013/MD040/MD025 failures only.

## Ported from attempt-1 vs new in attempt-2

**Ported:** real lint-matrix collector + parsers; lintConfigContract locks;
skippedPaths/bypass; run.ts cache/exit0/clean worktree; depcruise scope; knip
include restore; ship/github/commitlint/actionlint/safeguard; secrets
allowlist; final-verify.sh; jscpd UI/CSS/calculator dedup; gate scripts;
CI/vercel/husky wiring; MD wraps; most gate tests.

**New / different:** `CONTRACTS_EXTRA_ROOT_DIRS` +
`tests/gates/contractsExtraRootDirs.test.ts` (avoid locked pathListDrift
edit); independent clone (not shared worktree refs); real local
`node_modules` before build/approve; approve only after isolated gates green.

## Registry approve audit (before successful approve)

| path                                                           | old → new sha256          | why                                    | (б)             | (в) | (г)          |
| -------------------------------------------------------------- | ------------------------- | -------------------------------------- | --------------- | --- | ------------ |
| `tests/contracts/calculator/cleanEmptyQuantities.test.ts`      | `b6a20d5b…` → `a7f71cdf…` | jscpd dedup via fixtures               | it=2 expect=2   | 0/0 | not softened |
| `tests/contracts/calculator/estimateFlow.test.ts`              | `59b288be…` → `9e8a5419…` | jscpd dedup                            | it=11 expect=31 | 0/0 | not softened |
| `tests/contracts/calculator/estimateFlowStairsBilling.test.ts` | `748238fb…` → `131432fd…` | jscpd dedup                            | it=2 expect=2   | 0/0 | not softened |
| `tests/gates/shipGuard.test.ts`                                | `6822f38d…` → `dcf198e8…` | block vercel even with check substring | it=4 expect=6   | 0/0 | not softened |
| `tests/gates/checkCommitlint.test.ts` _(new)_                  | → `59464256…`             | coverage-floor                         | it=5            | 0/0 | strict       |
| `tests/gates/checkJsonParse.test.ts` _(new)_                   | → `87d7bbbd…`             | coverage-floor                         | it=4            | 0/0 | strict       |
| `tests/gates/contractsExtraRootDirs.test.ts` _(new)_           | → `6034ee23…`             | shared without lock drift              | it=2            | 0/0 | strict       |
| `tests/gates/editorconfigCheck.test.ts` _(new)_                | → `64dedcff…`             | editorconfig gate                      | it=3            | 0/0 | strict       |
| `tests/gates/ensureActionlintContract.test.ts` _(new)_         | → `18f1be61…`             | actionlint pin                         | it=1            | 0/0 | strict       |
| `tests/gates/githubProtection.test.ts` _(new)_                 | → `5d1a8289…`             | 401/403 messages                       | it=4            | 0/0 | strict       |
| `tests/gates/lintConfigContract.test.ts` _(new)_               | → `90bfa3d5…`             | threshold locks                        | it=14           | 0/0 | strict       |
| `tests/gates/lintCoverageLog.test.ts` _(new)_                  | → `c4b10910…`             | matrix fixtures                        | it=4            | 0/0 | strict       |
| `tests/gates/packageAliasesContract.test.ts` _(new)_           | → `f14b715b…`             | alias lock                             | it=1            | 0/0 | strict       |
| `tests/gates/parseToolReports.test.ts` _(new)_                 | → `1063c02a…`             | real report parsers                    | it=7            | 0/0 | strict       |
| `tests/gates/safeguardDenialCopy.test.ts` _(new)_              | → `53f092af…`             | read+change deny                       | it=1            | 0/0 | strict       |
| `tests/gates/secretsScan.test.ts` _(new)_                      | → `82f7afe4…`             | secrets scanner                        | it=3            | 0/0 | strict       |
| `tests/gates/skippedPathsContract.test.ts` _(new)_             | → `4dd289e2…`             | skippedPaths                           | it=3            | 0/0 | strict       |
| `tests/gates/stopHookFailClosed.test.ts` _(new)_               | → `135e6364…`             | failClosed                             | it=1            | 0/0 | strict       |

Approve reason: jscpd dedup + shipGuard prod-bypass; new gate contract tests;
`CONTRACTS_EXTRA_ROOT_DIRS` avoids pathListDrift lock drift; no softened
assertions.

Approve attempts: (1) prettier README → rollback; (2) Turbopack missing `next`
via nm symlink → rollback; (3) real install → **check passed**, 111 entries
signed.

## Memory ids

- updated: `kb:43f7448a-552f-4286-b1f7-380851ac2bfe` (approve-cycle + matrix)
- updated: `kb:4a111876-7756-4df6-aadd-cbf4e0048406` (EXTRA_ROOT_DIRS approach)
- related: `kb:b9a94643-d1d3-47b1-9729-655b9d65470f` (coverage-floor scripts)

## БЛОКЕРИ / residual risks

- GitHub protection live: **401** (token), not 403; required-check **НЕЯСНО**.
- jscpd 5.4.x JSON **does** expose `duplicates[].firstFile` /
  `secondFile` when clones > 0 (shown at minTokens 50). Aggregate-only claim
  is **false**.
- Quality gate without proven required status check; Vercel deploys main on
  build only; local git hook-skip flag still possible.
- **№09 stop failClosed:** tracked hook + test fail-closed mutation
  **ДОКАЗАНО**; whether Cursor `failClosed` blocks the **stop** event itself
  remains **НЕЯСНО** (docs general; stop section does not prove UX).
- ESC-04 meaning restored to **(B)** in docs + light profile (frontmatter
  stays in `TIER2_EXTRA_IDS` only).

## Garbage / checkpoints

| Ref                             | Value                                     |
| ------------------------------- | ----------------------------------------- |
| attempt-1 `garbage/attempt-1`   | `077d758` (`/tmp/wt-attempt-1`)           |
| attempt-2 `garbage/attempt-2`   | not created (ЗЕЛЕНО)                      |
| `refs/checkpoints/pre-autonomy` | `ffa32cb`                                 |
| `refs/checkpoints/1`            | `102c885`                                 |
| `refs/checkpoints/2`            | `a59a1bc`                                 |
| `refs/checkpoints/3`            | `77e08b5` (tip; was mislabeled `7cb7c31`) |

## 22-item table (summary)

| ID    | Item                                                            | Status                                  |
| ----- | --------------------------------------------------------------- | --------------------------------------- |
| 01–02 | jscpd 3/60/0 + lintConfigContract                               | locked / 0 clones                       |
| 03    | github-protection                                               | open owner (401; required-check НЕЯСНО) |
| 04–08 | empty-list/cache, CI check, secrets, depcruise, Vercel build    | done                                    |
| 09–11 | stop failClosed, backlog dates, alias `all`                     | 09 НЕЯСНО; 10–11 done                   |
| 12–16 | safeguard copy, CI pins, actionlint, commitlint, editorconfig   | done                                    |
| 17–21 | markdownlint, frontmatter, pre-commit dirty, JSON/JSONC, bypass | done                                    |
| 22    | pass log/matrix real reports                                    | done                                    |

## Attempt-2-fix corrections (`guardrails/attempt-2-fix`)

1. Removed commitlint `/^checkpoint\b/i` ignore; `pnpm run check:commitlint`
   red on all 7 checkpoint commits after `origin/main` fetch.
2. Tracked `scripts/cursor-hooks/agent-stop.mjs`; test fails if missing;
   mutation exit(0) fails test; `failClosed: true` on stop in
   `hooks.agent.json`. №09 Cursor stop-block UX still **НЕЯСНО**.
3. ESC-04 docs/registry restored to **(B)**; MD lint green without meaning
   flip back to A.
4. Report: tip hash, counts, 401, jscpd per-file, commitlint decision;
   `kind: report` (+ schema/template registration).

## Final-verify output (verbatim)

```text
=== final-verify: repo=/tmp/wt-attempt-2 ===
=== baseline=/tmp/baseline.json ===
check_exit=0
check_log=/tmp/final-verify-check.log
{
  "currentTests": {
    "testFiles": 111,
    "itOrTestCalls": 395,
    "expectCalls": 827,
    "skip": 0,
    "only": 0
  },
  "reasons": []
}
=== manifest.lock vs b6366eb ===
diff --git a/tests/manifest.lock.json b/tests/manifest.lock.json
index c242c48..00afe5d 100644
--- a/tests/manifest.lock.json
+++ b/tests/manifest.lock.json
@@ -88,7 +88,7 @@
     },
     {
       "path": "tests/contracts/calculator/cleanEmptyQuantities.test.ts",
-      "sha256": "b6a20d5b685d5afab190bda0ea167ae85b42c962ec766385bb8a2d2e4e115e7c",
+      "sha256": "a7f71cdf49e2a53973412e47de12340bb44a76b3338aec7eb01dfeb01f623dfe",
       "added": "2026-11-09"
     },
     {
@@ -103,7 +103,7 @@
     },
     {
       "path": "tests/contracts/calculator/estimateFlow.test.ts",
-      "sha256": "59b288bee831c0e8f4d0c8ee814d17832749d1e5d8df5c67fd15359fe68177ed",
+      "sha256": "9e8a5419e18d06b5a864b38d582a7f9fe1ec8ec37b771405717a44b640bec85d",
       "added": "2026-11-09"
     },
     {
@@ -118,7 +118,7 @@
     },
     {
       "path": "tests/contracts/calculator/estimateFlowStairsBilling.test.ts",
-      "sha256": "748238fb5ecff436b5df45afc10c29b5af87f5da2827210af41bf45dd2f62276",
+      "sha256": "131432fd9de71e5f456a82e3c6178d5d80652b3d9cf3e6734b160a05f8fffbf2",
       "added": "2026-11-09"
     },
     {
@@ -191,6 +191,11 @@
       "sha256": "d5a3db34f629d7337bc792eb4e240a34d49db8dd0d85db47ffc81f7abdd07344",
       "added": "2026-11-10"
     },
+    {
+      "path": "tests/gates/checkCommitlint.test.ts",
+      "sha256": "594642569ca5594fcc12bf38a3b10bd33077ae5d3f33f959bf031cec7b865afe",
+      "added": "2026-11-16"
+    },
     {
       "path": "tests/gates/checkContentLayout.test.ts",
       "sha256": "ea6376018a6a2a1aa3319af28cf662e489d58934f4e847062aaeb71149460f71",
@@ -201,6 +206,11 @@
       "sha256": "0148846ce2bb9f9806b9413943d1d707771639d85b7648e727700f30d3d0986d",
       "added": "2026-11-10"
     },
+    {
+      "path": "tests/gates/checkJsonParse.test.ts",
+      "sha256": "87d7bbbd83cb3174634994eb0bfa809c6fa05f50d828822f67edb7cca72adf77",
+      "added": "2026-11-16"
+    },
     {
       "path": "tests/gates/checkScriptsCli.test.ts",
       "sha256": "51b6a9bc256f7916b8eba7e0bb1fc8aeb9e0338b50ff55113ec911103db50045",
@@ -211,6 +221,11 @@
       "sha256": "df11e1381bd529abeb961ce68c94982de925de0abd483eee641331c894e307e5",
       "added": "2026-11-13"
     },
+    {
+      "path": "tests/gates/contractsExtraRootDirs.test.ts",
+      "sha256": "6034ee23cd25cc0ae1899dbd819401dd867c6e3d19eed1a9fc7d8b4e4e2ead94",
+      "added": "2026-11-16"
+    },
     {
       "path": "tests/gates/contractsLayoutContract.test.ts",
       "sha256": "941a214e842761241e49c13fc0101704bf389830e6d7ca0282ec7e8b49d90378",
@@ -221,6 +236,16 @@
       "sha256": "848dc6044555ce9a9fda030e468b9c2b13abae7e848c0fe05724b39771b666e5",
       "added": "2026-11-10"
     },
+    {
+      "path": "tests/gates/editorconfigCheck.test.ts",
+      "sha256": "64dedcffb57fbba1942cdb69c11a7161587fce138bc7b8efe020654e12e36536",
+      "added": "2026-11-16"
+    },
+    {
+      "path": "tests/gates/ensureActionlintContract.test.ts",
+      "sha256": "18f1be6102d550a0374e654f47dd00b554e685f1827093ea0c73335e35b821fb",
+      "added": "2026-11-16"
=== safeguard-ish paths vs b6366eb ===
.dependency-cruiser.cjs
.github/workflows/quality-gate.yml
.husky/pre-commit
.jscpd.json
knip.jsonc
package.json
scripts/bypass-allowlist.json
scripts/cursor-hooks/README.md
scripts/cursor-hooks/agent-safeguard-guard.mjs
scripts/cursor-hooks/ship-guard-lib.mjs
scripts/gates/README.md
scripts/gates/registry.ts
scripts/gates/run.ts
ЗЕЛЕНО
```
