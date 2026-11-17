---
kind: standard
id: guardrails-post-refactor
title: "Guardrails post-refactor verification (read-only)"
status: active
created: 2026-11-16
updated: 2026-11-16
owner: agent
base: b6366eb
---

## Guardrails post-refactor — verification report

**Generated:** 2026-11-16 (this session only).
**Base:** `b6366eb` (tree identical to `origin/main` `a6541e2`: `git diff
--quiet b6366eb a6541e2` → YES).
**HEAD:** `b6366eb` — `git log --oneline b6366eb..HEAD` is empty. All
remediation is **uncommitted working tree**.
**Mode:** read-only except this file.

**ПОПРАВКА НА СТАР ОТЧЕТ:** предишен агентски отчет твърдеше `pnpm run check`
EXIT 0. **Сега** (тази сесия): EXIT **1**, failed check: `e2e` (Playwright
browser missing under `/tmp/cursor-sandbox-cache/...`).

**Note on `docs/`:** writing under `docs/reports/` succeeded. `docs/` is **not**
gitignored. jscpd ignore includes `**/docs/**` (0 tracked code exts under
`docs/`).

---

## 1. ИЗБРОЯВАНЕ

- **ЗАТВОРЕНИ с отрицателно доказателство (тази сесия):** 5 — №01, №06, №09,
  №16, №20.
- **ЧАСТИЧНО / НЕДОКАЗАН:** 16 — №02, 03, 04, 05, 07, 08, 10, 11, 13, 14, 15,
  17, 18, 19, 21, 22.
- **НЕ СА ПИПНАТИ:** 1 — №12.
- **ОТЛОЖЕНИ към owner:** Knip `entry` narrowing
  (`tests/gates/lintConfigContract.test.ts:117-121`); плюс API protection / ship
  substring / minTokens 60 vs plan 20 / commitlint types / actionlint OS / LINT
  bodies / registry approve / MD013 nested / test-results frontmatter.
- **Червени гейтове сега:** `pnpm run check`→1 (`e2e`); `check:light`→1
  (`frontmatter`,`test-coverage`,`coverage-floor`); `check:frontmatter`→1;
  `test:contracts`→1; `check:github-protection`→1 (HTTP 401).
- **Нарушения на забраните (раздел 5) РАЗХЛАБВАНЕ брой:** 6.
- **Решения за owner (номера):**
  1. minTokens 60 срещу plan 20?
  2. Knip entry narrow сега?
  3. GitHub Pro/token за protection (401)?
  4. Махане на ship изключение при подниз `pnpm run check` (вкл. comment)?
  5. commitlint types `test|ci|build|perf`?
  6. actionlint само linux_amd64?
  7. №12 denial text read+write?
  8. LINT-002…007 open bodies?
  9. registry approve за нови gate тестове?
  10. MD013 nested false окончателно?
  11. Ignore `test-results/**` в frontmatter walk?

---

## 2. СЪСТОЯНИЕ СЕГА (изход)

### 2.1 `git status --short`

Общо редове: **191**. Първите 30:

```text
 M .dependency-cruiser.cjs
 M .github/dependabot.yml
 M .github/workflows/quality-gate.yml
 M .husky/pre-commit
 M .jscpd.json
 M .markdownlint.json
 M AGENTS.md
 M ARCHITECTURE.md
 M DESIGN-SYSTEM.md
 M MASTER_PROJECT_AUDIT_BACKLOG.md
 M README.md
 M SECURITY.md
 M TREE.md
 M UI-LOGIC-DATA.md
 M content/README.md
 M content/projects/README.md
 M docs/README.md
 M docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
 M docs/decisions/ADR-0002-content-layer-folder-layout.md
 M docs/decisions/ADR-0003-src-layer-architecture.md
 M docs/decisions/ADR-0004-raster-images-avif-only.md
 M docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md
 M docs/decisions/ADR-0006-knowledge-memory-protocol.md
 M docs/guides/content-guide.md
 M docs/guides/images-and-media.md
 M docs/guides/seo-and-analytics.md
 M docs/plan/axis-prompts/architecture-rules-and-boundaries/reports/architecture-rules-and-boundaries-report-2026-11-12.md
 M docs/plan/axis-prompts/dead-code-and-duplication/reports/dead-code-and-duplication-report-2026-11-12.md
 M docs/plan/axis-prompts/dependencies-and-supply-chain/reports/dependencies-and-supply-chain-report-2026-11-13.md
 M docs/plan/axis-prompts/documentation/PROMPT.md
```

Последните 30:

```text
?? scripts/check-commitlint.ts
?? scripts/check-json-parse.ts
?? scripts/cli/
?? scripts/editorconfig-check/
?? scripts/github-protection/
?? scripts/lint-matrix/
?? scripts/secrets-scan/
?? scripts/tools/
?? src/contracts/shared/
?? src/logic/site/README.md
?? strict-guardrails-22-remediation.md
?? tests/contracts/calculator/README.md
?? tests/gates/README.md
?? tests/gates/checkCommitlint.test.ts
?? tests/gates/checkJsonParse.test.ts
?? tests/gates/editorconfigCheck.test.ts
?? tests/gates/ensureActionlintContract.test.ts
?? tests/gates/githubProtection.test.ts
?? tests/gates/lintConfigContract.test.ts
?? tests/gates/lintCoverageLog.test.ts
?? tests/gates/packageAliasesContract.test.ts
?? tests/gates/secretsScan.test.ts
?? tests/gates/skippedPathsContract.test.ts
?? tests/gates/stopHookFailClosed.test.ts
?? vercel.json
```

(Пълният status е 191 реда; средните са M върху docs/src/scripts/tests.)

### 2.2 `git log --oneline b6366eb..HEAD`

```text
(empty)
```

### 2.3 `git diff --stat b6366eb`

```text
163 files changed, 5529 insertions(+), 2622 deletions(-)
```

(Untracked не влизат в `--stat`.)

### 2.4 `git stash list`

```text
(empty)
```

### 2.5 `git worktree list`

```text
/devtools/Projects/Stefanov-ProTiles  b6366eb [remediation/linting-and-formatting-02]
/tmp/stefanov-review-ffda64a          ffda64a (detached HEAD) prunable
```

### 2.6 `cat .jscpd.json`

```json
{
  "threshold": 0,
  "exitCode": 1,
  "mode": "strict",
  "reporters": ["console"],
  "minLines": 3,
  "minTokens": 60,
  "ignore": [
    "**/node_modules/**",
    "**/.next/**",
    "**/coverage/**",
    "**/.tmp/**",
    "**/.cursor/**",
    "**/.agent/**",
    "**/.scratch/**",
    "**/.artefacts/**",
    "**/docs/**",
    "**/public/**",
    "**/content/**",
    "**/.USER/**"
  ],
  "pattern": "**/*.{ts,tsx,js,mjs,css}"
}
```

### 2.7 `pnpm run check`

- **EXIT:** 1
- **ELAPSED:** 117.41 s
- Лог редове: 124
- `gates: 1 check(s) failed: e2e`
- Pass-log **не** презаписан (няма `wrote .tmp/lint-pass-log` в лога; mtime
  `.tmp/lint-pass-log.md` = `2026-11-16 05:45:08`).

Първи 30:

```text
$ tsx scripts/gates/run.ts --tier=2
gates: tier=2 files=0 checks=prettier,eslint,stylelint,json-parse,markdownlint,frontmatter,tsc,tsdoc,app-routes,layout-shell,template-routes,logic-layout,contracts-layout,placement-rules,content-layout,cruise,next-typescript,css-unused,audit-design-tokens,audit-localize,knip,jscpd,bypass,secrets,editorconfig,actionlint,commitlint,registry,test-coverage,coverage-floor,build,e2e
gates: group g1 (15 checks)
gates: start json-parse
gates: start frontmatter
gates: start app-routes
gates: start layout-shell
gates: start template-routes
gates: start logic-layout
gates: start contracts-layout
gates: start placement-rules
gates: start content-layout
gates: start bypass
gates: start secrets
gates: start editorconfig
gates: start actionlint
gates: start commitlint
gates: start registry
gates: ok placement-rules
gates: ok layout-shell
gates: ok json-parse
gates: ok contracts-layout
gates: ok template-routes
gates: ok logic-layout
gates: ok secrets
gates: ok commitlint
gates: ok registry
gates: ok app-routes
gates: ok actionlint
gates: ok bypass
```

Последни ключови редове:

```text
Playwright: Executable doesn't exist at /tmp/cursor-sandbox-cache/.../chrome-headless-shell
19 failed / 1 passed
gates: FAIL e2e
gates: 1 check(s) failed: e2e
ELAPSED:117.41 EXIT:1
```

### 2.8 Отделни скриптове (`command|exit|seconds`)

```text
lint:eslint|0|11.41
format:check|0|5.55
lint:style|0|0.63
lint:css-unused|0|0.18
lint:types|0|4.11
check:next-typescript|0|92.91
lint:knip|0|0.96
lint:dup|0|0.13
cruise|0|1.00
lint:md|0|1.37
check:frontmatter|1|0.28
check:tsdoc|0|1.18
check:bypass-annotations|0|0.21
check:secrets|0|0.19
check:editorconfig|0|0.20
check:json-parse|0|0.18
check:actionlint|0|0.17
check:commitlint|0|0.16
check:github-protection|1|0.73
test:registry:check|0|0.18
check:coverage-floor|0|0.18
check:content-layout|0|0.20
check:app-routes|0|0.18
check:layout-shell|0|0.16
check:template-routes|0|0.18
check:contracts-layout|0|0.17
check:logic-layout|0|0.16
check:placement-rules|0|0.18
audit:localize|0|0.25
audit:design-tokens|0|0.19
test:contracts|1|5.51
check:light|1|116.91
```

`check:frontmatter` / `check:light` / `test:contracts` fail заради 19×
`test-results/**/error-context.md` след failed e2e. `check:github-protection`:
`Unexpected HTTP 401`.

### 2.9 Версии

| Tool               | Version      | Source                                          |
| ------------------ | ------------ | ----------------------------------------------- |
| node               | v26.13.1     | `node -v`                                       |
| pnpm               | 12.18.0      | `pnpm -v`                                       |
| jscpd              | 5.4.3        | node_modules                                    |
| knip               | 6.45.1       | `node_modules/knip/package.json`                |
| dependency-cruiser | 18.7.2       | node_modules                                    |
| markdownlint-cli   | 0.50.0       | node_modules                                    |
| markdownlint lib   | НЕ ПРОВЕРЕНО | ENOENT `node_modules/markdownlint/package.json` |
| prettier           | 3.10.1       | node_modules                                    |
| eslint             | 10.15.0      | node_modules                                    |
| stylelint          | 16.26.1      | node_modules                                    |
| @commitlint/cli    | 19.8.1       | node_modules                                    |
| actionlint         | 1.7.12       | `.tmp/tools/actionlint/actionlint -version`     |

---

## 3. ПО ЕДИН ЗАПИС (22)

Комит колона: **none** (HEAD=`b6366eb`).

| №   | какво беше            | статус         | комит | файл:ред                                          | ОТРИЦАТЕЛНО ДОКАЗАТЕЛСТВО                                                                 | остатъчен риск                                                                |
| --- | --------------------- | -------------- | ----- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 01  | jscpd 8/70; plan 3/20 | ЗАТВОРЕН @3/60 | none  | `.jscpd.json`; `lintConfigContract.test.ts:50-53` | `/tmp` twin `.ts` → jscpd EXIT1 „Found 1 clones… over threshold (0.0%)“; one file → EXIT0 | vs plan 20; ignore docs/content                                               |
| 02  | configs unlocked      | ЧАСТИЧНО       | none  | `tests/gates/lintConfigContract.test.ts`          | 9 vitest pass; няма live mutate→fail                                                      | Knip entry deferred :117-121                                                  |
| 03  | protection 403        | ЧАСТИЧНО       | none  | `check:github-protection` script                  | EXIT1 HTTP 401                                                                            | not in tier2                                                                  |
| 04  | empty→exit0+cache     | ЧАСТИЧНО       | none  | `run.ts` removed eval exit0 (diff)                | НЕДОКАЗАН empty-list fail this session                                                    | tier0/1 edges                                                                 |
| 05  | CI run.ts direct      | ЧАСТИЧНО       | none  | `quality-gate.yml:44`                             | contract locks yml; CI not run here                                                       | remote unverified                                                             |
| 06  | no secrets scan       | ЗАТВОРЕН       | none  | `scripts/secrets-scan/scan-secrets.ts`            | AKIA fixture → throw; clean → 0; vitest 3 pass                                            | git ls-files only                                                             |
| 07  | depcruise src only    | ЧАСТИЧНО       | none  | `package.json:30`; `.dependency-cruiser.cjs`      | cruise EXIT0 445 modules; no injected fail                                                | tests allowed for readContentJson                                             |
| 08  | no vercel pin         | ЧАСТИЧНО       | none  | `vercel.json`; `ship-guard-lib.mjs:57-59`         | `vercel --prod` denied; `vercel --prod # pnpm run check` **allowed**                      | comment bypass                                                                |
| 09  | stop soft catch       | ЗАТВОРЕН       | none  | `agent-stop.mjs:116-119`; failClosed JSON         | bad stdin EXIT1; `{}` EXIT0                                                               | Cursor failClosed UX НЕЯСНО                                                   |
| 10  | LINT open             | ЧАСТИЧНО       | none  | backlog :2176+ status; :136-220 bodies            | n/a                                                                                       | dual open/resolved                                                            |
| 11  | alias all             | ЧАСТИЧНО       | none  | `package.json:28-29`                              | scripts equal; contract untracked                                                         | uncommitted                                                                   |
| 12  | denial text           | НЕ             | none  | `agent-safeguard-guard.mjs:46`                    | n/a                                                                                       | still „Опит за промяна“                                                       |
| 13  | floating actions      | ЧАСТИЧНО       | none  | quality-gate SHA + `.nvmrc`                       | contract forbids `@vN`                                                                    | CI not executed                                                               |
| 14  | no actionlint         | ЧАСТИЧНО       | none  | `ensure-actionlint.ts` linux                      | `check:actionlint` EXIT0                                                                  | no mac/win                                                                    |
| 15  | no commitlint         | ЧАСТИЧНО       | none  | `commitlint.config.mjs`                           | empty range EXIT0; no bad-msg fail proof                                                  | extra types                                                                   |
| 16  | no editorconfig gate  | ЗАТВОРЕН       | none  | `editorconfig-check/`                             | vitest 3 pass                                                                             | scope                                                                         |
| 17  | MD false              | ЧАСТИЧНО       | none  | `.markdownlint.json`                              | `lint:md` EXIT0                                                                           | MD013 nested false                                                            |
| 18  | frontmatter∉light     | ЧАСТИЧНО       | none  | `registry.ts:619`                                 | in light IDs; light EXIT1 now                                                             | not in CI/husky                                                               |
| 19  | pre-commit tier1      | ЧАСТИЧНО       | none  | `.husky/pre-commit:3`; `run.ts:173-205`           | dirty refusal not husky-run here                                                          | uses name-only+untracked                                                      |
| 20  | json tier0 only       | ЗАТВОРЕН       | none  | `check-json-parse.ts`                             | bad JSON throw; good 0                                                                    | JSONC naming                                                                  |
| 21  | narrow bypass         | ЧАСТИЧНО       | none  | `check-bypass-annotations.ts`                     | vitest eslint-disable outside allowlist                                                   | missing jscpd-ignore, md-capture, @public/@internal; ignore-lists not scanned |
| 22  | pass log/matrix       | ЧАСТИЧНО       | none  | `lint-matrix/*`; `run.ts`                         | lintCoverageLog 4 fixtures                                                                | `collect-reports.ts:44-64` invents coverage                                   |

### Explicit

**08:** Да — `ship-guard-lib.mjs:57-59` negates deploy rule when command matches
`pnpm run check`. Proven: `vercel --prod # pnpm run check` → allow.

**18:** `check:light` only in `package.json` (also `lint:gate`). `rg` on
`.github/workflows` + `.husky`: 0 hits.

**21:** Bypass scanner + `skippedPaths` schema. **Не:**
eslint/stylelint/prettier/markdownlint/jscpd/knip ignore configs as annotation
scan; missing kinds above.

**06/16/20:** Да — в tier2; EXIT0 standalone; negative fixtures/API prove fail.

---

## 4. jscpd — РЕАЛНИ ЧИСЛА

### Config / history

Live: §2.6. `git log --oneline -- .jscpd.json` tip `b5c9104` (committed
history). Current 3/60/0 is **uncommitted**.

### Table (minLines 3, threshold 0, current ignore)

| minTokens | clones | duplicatedLines |                  % | exit |
| --------: | -----: | --------------: | -----------------: | ---: |
|        20 |    732 |            4402 | 11.462347672117486 |    1 |
|        30 |    269 |            1934 |  5.042367357580498 |    1 |
|        40 |     97 |             826 |  2.156995874027263 |    1 |
|        50 |     24 |             226 |  0.591839941339758 |    1 |
|        60 |      0 |               0 |                0.0 |    0 |
|        70 |      0 |               0 |                0.0 |    0 |

Commands: `/tmp/jscpd-measure-N/config.json` from live `.jscpd.json` with
`minTokens` overridden; `pnpm exec jscpd --config … --output …`.

### Buckets at 60

0 clones → tests↔tests 0, src↔src 0, scripts↔scripts 0, mixed 0.

At 20: tests↔tests 317; src↔src 285; scripts↔scripts 121; mixed 6; other↔other
3; total 732.

### Each clone at 60

(none)

### Ignore hiding

| pattern                                                                               |             tracked code-ext count |
| ------------------------------------------------------------------------------------- | ---------------------------------: |
| node_modules/.next/coverage/.tmp/.cursor/.agent/.scratch/.artefacts/.USER/docs/public |           0 each under those trees |
| `**/content/**`                                                                       | **3** (`tests/logic/content/*.ts`) |

Matrix requires jscpd for those extensions; gate not red because inventing
coverage after `lint:dup` 0.

### Registry at 50 (60 has 0)

24 clone files; 13 in `tests/manifest.lock.json`; 11 not.

### 60 vs plan „не над 20“

**Не съответства.** Plan Absolute: `strict-guardrails-22-remediation.md` ~L30-31
/ L169-170 → 20. Owner decision: `reports/guardrail-revision-3-2026-11-16.md`
L15-23, date **2026-11-16**, **3/60/0**.

---

## 5. НАРУШЕНИЯ НА ЗАБРАНИТЕ

### Severity warn/off

- eslint/stylelint configs: **0** severity downgrades found in diff set.
- markdownlint: top-level `false` removed; MD013 nested
  `tables/code_blocks/headings: false` — **РАЗХЛАБВАНЕ** (plan-allowed).
- depcruise: **РАЗХЛАБВАНЕ** `pathNot` includes `^tests/` for readContentJson.

### max-warnings above zero

**0 намерени** (still 0).

### New ignore/allowlist

- bypass-allowlist: `skippedPaths: []` + 2 prettier-ignore rows for owner-action
  md.
- knip: `include` list added; ignore still `[]`; entry still wide.
- jscpd ignore patterns unchanged vs b6366eb; thresholds 8/70→3/60.

### Suppressions before→after (src/tests/scripts/reports)

| pattern                                  | before |                  after |
| ---------------------------------------- | -----: | ---------------------: |
| eslint-disable                           |      8 |                      8 |
| @ts-expect-error                         |      7 |                      7 |
| @ts-ignore                               |      1 |                      1 |
| @ts-nocheck                              |      0 | 1 (scanner regex line) |
| prettier-ignore                          |      2 |                      7 |
| knip-ignore                              |      1 |                      1 |
| jscpd/md/stylelint/istanbul/c8/v8 ignore |      0 |                      0 |

### Soft skips

- `.github` continue-on-error / if:false: **0**.
- `|| true` in gates/husky: **0**.
- Diff removes empty-list `node --eval process.exit(0)` shims.

### Frozen tests/registry

Modified: calculator tests, pathListDrift, `tests/manifest.lock.json` + `.sig`,
README. Many new untracked `tests/gates/*`.

### Protected files touched

`.husky/pre-commit`, workflows, `.jscpd.json`, `.markdownlint.json`,
`.dependency-cruiser.cjs`, `knip.jsonc`, `package.json`, bypass-allowlist,
manifest lock/sig, new `vercel.json`, new commitlint files.

### Deleted product files

**0**.

### Hook bypass in history

reflog sample: no bypass flags in shown subjects. Shell history: **НЕ
ПРОВЕРЕНО** (command containing those tokens was blocked by ship hook).

### Dummy tokens for dup

**НЕ ПРОВЕРЕНО** across full diff.

### New deps

`@commitlint/cli`, `@commitlint/types`, `conventional-commits-parser`.

### РАЗХЛАБВАНЕ (6)

1. jscpd 60 vs plan 20 — owner rev3 2026-11-16.
2. MD013 nested false — plan §17.
3. depcruise tests pathNot.
4. Ship substring `pnpm run check`.
5. +2 allowlist prettier-ignore docs rows.
6. Knip entry still wide (deferred).

---

## 6. ОТКЛОНЕНИЯ ОТ ПЛАНА

| точка                       | статус    | защо                                           |
| --------------------------- | --------- | ---------------------------------------------- |
| jscpd 3/20                  | различно  | owner 3/60                                     |
| git ls-files matrix         | направено | `collect-reports.ts:20-34`                     |
| `.tmp/lint-pass-log.md`     | частично  | write on success only; stale on fail           |
| lintConfigContract          | направено | locks 60 not 20                                |
| lintCoverageLog             | направено | fixtures                                       |
| Knip run()/getGraph()       | **не**    | API in `knip/dist/run.d.ts`; gates do not call |
| github-protection separate  | направено |                                                |
| vercel build only           | направено |                                                |
| commitlint empty range      | направено |                                                |
| `.cursor/` gitignored       | направено | `.gitignore:26`                                |
| Knip entry narrow           | не        | deferred                                       |
| №12 copy                    | не        |                                                |
| real tool reports in matrix | различно  | invents from extensions                        |

---

## 7. НЕЯСНО — с изход

**failClosed:** process EXIT1 on bad stdin proven; `failClosed: true` in hooks
JSON. Cursor hard-block vs followup: **НЕЯСНО**.

**knip API:** `run` + `session.getGraph` exist (`run.d.ts:4-23`). Gates unused.

**Prettier ignored file:** `--file-info pnpm-lock.yaml` → `ignored: true`;
`--check` EXIT0 „All matched files…“.

**markdownlint ignored:** `.tmp/mdtest/x.md` → „No matching files found“ EXIT0.

**git diff --quiet:** dirty tree EXIT1. Real commit -a / path: **НЕ ПРОВЕРЕНО**
(read-only). Pre-commit clean check: `run.ts:173-205`.

**Outside matrix:** txt1, yml2 (workflow mapped), d.ts1,
husky/nvmrc/editorconfig/prettierrc tracked; `extensionForPath` null → no matrix
tools.

**depcruise:** EXIT0, 0 violations, 445 modules.

**Red→log:** failed check no write; old log kept (mtime 05:45:08).

**Clean clone Playwright / tracked rewrites:** e2e failed missing browser here;
`next-env.d.ts` gitignored and rewritten at 05:57; tsconfig not dirty.

---

## 8. ОСТАТЪЧНИ РИСКОВЕ

1. Ship allow `vercel --prod # pnpm run check` — доказано.
2. Matrix invents coverage — доказано код.
3. jscpd hides `tests/logic/content/*` — доказано.
4. Wide Knip entry — доказано.
5. Protection not in tier2 / API 401 — доказано.
6. Vercel build-only — доказано.
7. Required check on main — НЕ ПРОВЕРЕНО.
8. Frontmatter scans test-results — доказано.
9. Stale pass-log after red — доказано.
10. №12 text — доказано.
11. Missing bypass kinds — доказано.
12. Prettier check ignored → EXIT0 — доказано.

---

## 9. РЕШЕНИЯ ЗА СОБСТВЕНИКА

1. **60 vs 20** | keep60 / force20 | Pref: amend plan if keep60 | force20 → 732
   clones
2. **Knip entry** | narrow / defer | Pref: narrow with measured list | may fail
   knip
3. **GitHub protection** | Pro / ESC / drop | Pref: ESC until Pro |
4. **Ship substring** | remove / artifact / keep | Pref: remove or redesign |
   breaks `check && vercel --prod` one-liner
5. **commitlint types** | five / keep extras | Pref: keep+update plan |
6. **actionlint OS** | linux-only / add darwin | Pref: linux-only |
7. **№12 text** | edit / leave | Pref: edit | safeguard touch
8. **LINT bodies** | append-only / rewrite | Pref: append-only |
9. **registry** | approve / drop tests | Pref: approve | lock dirty
10. **MD013 nested** | keep / enable tables | Pref: keep |
11. **test-results frontmatter** | ignore / clean first | Pref: ignore in walk |
12. **ESC-04** | already in light | keep; not required in husky |

---

## Appendix — negative proofs (raw)

### jscpd FAIL (EXIT 1)

```text
Clone found (typescript)
 - src/a.ts [1:1 - 13:2] (13 lines, 103 tokens)
   src/b.ts [1:1 - 13:2]
Found 1 clones.
ERROR: jscpd found too many duplicates (50.0%) over threshold (0.0%)
```

### jscpd PASS (EXIT 0)

```text
Found 0 clones.
```

### stop FAIL (EXIT 1)

```text
agent-stop: Expected property name or '}' in JSON at position 1 (line 1 column 2)
```

### stop PASS (EXIT 0)

```text
{}
```

### secrets / json

- SECRET: `x.txt:1 [aws-access-key] AKIAIOSFODNN7EXAMPLE` → assert throws; clean
  OK.
- JSON: `check-json-parse: parse failures: x.json: …` → bad; good OK.

### Vitest

`vitest run` 8 files / 30 tests EXIT0 (lintCoverageLog, secrets, json, stop,
editorconfig, skippedPaths, lintConfigContract, githubProtection).

---

## Cleanup note

Temp `/tmp/jscpd-neg-proof*` removed where possible. Measure dirs
`/tmp/jscpd-measure-*` may remain. This report file is the only intended write.
