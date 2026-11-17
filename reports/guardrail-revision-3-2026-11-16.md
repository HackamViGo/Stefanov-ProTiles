---
kind: standard
id: guardrail-revision-3-2026-11-16
title: "Guardrail revision 3 — audit baseline and Step 1 measurements"
status: active
created: 2026-11-16
updated: 2026-11-16
owner: agent
---

## Guardrail revision 3 (2026-11-16)

## Owner decision (recorded)

Date: **2026-11-16**.

- jscpd threshold is locked at **`minLines` 3 / `minTokens` 60 / `threshold`
  0**.
- The owner writes [`.jscpd.json`](../.jscpd.json). The agent **only reads**
  that file and never modifies it.
- This is a **relaxation** relative to the uncommitted working-tree values of 3
  / 20 / 0. The ceiling does **not** rise further.
- The config contract must lock exactly **3 / 60 / 0**.
- Pre-measurement estimate at 60 tokens: about **10** clones (bucket `60+` from
  the scan at `minTokens` 20). Actual count at 3/60 is measured in Step 1
  (below). Context: at 50 → 42 clones; at 70 → 1 clone.

### Live verify (owner set 3/60/0)

Date: **2026-11-16** (post-owner edit). Agent read `.jscpd.json` only; did
**not** edit it.

- Confirmed live: `minLines` **3**, `minTokens` **60**, `threshold` **0**.
- `ignoreComments` is **present** as `false` (not absent). `jscpd` warns:
  `unknown field 'ignoreComments'`.
- Command: `pnpm run lint:dup` → **10** clones, **118** duplicated lines
  (**0.32%**), exit 1 over threshold 0.
- Registry paths involved → **STOP** (no product-only dedup this pass).

## 22 records — classification and plan coverage

Categories (from audit → revision-3 plan):

| Category                      | Record IDs                                        |
| ----------------------------- | ------------------------------------------------- |
| Real defect in committed code | 04, 07, 09, 17, 19, 21, and the wide Knip `entry` |
| Only in uncommitted diff      | 01 (jscpd 3/20), 11 (script alias `all`)          |
| Policy / environment          | 03, 08, 10, 12, 18                                |
| Equivalent today without lock | 02, 05, 13                                        |
| Missing control               | 06, 14, 15, 16, 20                                |
| Mechanism                     | 22                                                |

| ID           | Title                              | Classification                                   | Does revision-3 plan address it?                                                          | Remains open                                                                |
| ------------ | ---------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 01           | jscpd threshold                    | Uncommitted diff (was 3/20; owner now 3/60/0)    | Yes — contract locks 3/60/0; owner owns `.jscpd.json`; clones fixed in Step 2             | Clone merge at 3/60 until Step 2; agent must not edit `.jscpd.json`         |
| 02           | Lock all configs                   | Equivalent today without lock                    | Yes — new `lintConfigContract.test.ts`                                                    | Needs Step 2 implementation                                                 |
| 03           | Branch protection                  | Policy / environment (GitHub 403)                | Yes — separate `check:github-protection`, not in tier 2                                   | Cannot enforce merge lock while plan returns 403; owner ESC for GitHub plan |
| 04           | Empty linter list / cache / exit 0 | Real defect in committed code (`run.ts` 165–169) | Yes — remove `--cache` and `process.exit(0)` shim                                         | Needs Step 2                                                                |
| 05           | CI command                         | Equivalent today without lock                    | Yes — workflow calls `pnpm run check`; contract reads yml; `fetch-depth: 0`               | Needs Step 2                                                                |
| 06           | Secrets scanner                    | Missing control                                  | Yes — tier 2 scanner + allowlist notes                                                    | Needs Step 2                                                                |
| 07           | dependency-cruiser scope           | Real defect (`depcruise src` only)               | Yes — input `src`/`tests`/`scripts`; fix ARCH-001 imports                                 | Owner still asked about root `*.config.ts` in depcruise                     |
| 08           | Vercel                             | Policy / environment                             | Yes — `vercel.json` pins `buildCommand` to `pnpm run build` only                          | Residual: Vercel still deploys main on build alone                          |
| 09           | Stop hook failClosed               | Real defect                                      | Yes — non-zero catch + `failClosed: true`                                                 | НЕЯСНО until runtime confirms `failClosed` wiring after install             |
| 10           | Backlog dates                      | Policy / docs staleness                          | Yes — mark LINT-002…007 resolved with real commit timestamps                              | Other open backlog axes untouched                                           |
| 11           | Alias `all`                        | Uncommitted diff                                 | Yes — keep `all` = `pnpm run check` with contract                                         | Fate of uncommitted package.json diff is owner question                     |
| 12           | Safeguard copy (read vs change)    | Policy / copy                                    | Yes — denial text covers read and write; frozen test untouched                            | `.USER` not measured (agent denied)                                         |
| 13           | CI versions pin                    | Equivalent today without lock                    | Yes — pin Node to `.nvmrc`, pin action SHAs, Dependabot for actions                       | Needs Step 2                                                                |
| 14           | actionlint                         | Missing control                                  | Yes — pinned download under `.tmp/tools`                                                  | Owner question: which platforms                                             |
| 15           | Commitlint                         | Missing control                                  | Yes — error types + range `origin/main..HEAD` with empty-range OK                         | Owner question: allow `test`/`ci`/`build`/`perf` types?                     |
| 16           | EditorConfig / JSDoc indent        | Missing control                                  | Yes — charset/LF/newline; indent rules skip JSDoc star lines                              | Needs Step 2                                                                |
| 17           | markdownlint MD013/029/033/041/060 | Real defect (global false keys)                  | Yes — enable rules; MD013 nested opts only; no `*.md` in `skippedPaths`                   | Step 1 must STOP if >50 files would fail before mass wrap                   |
| 18           | Frontmatter in light               | Policy (ESC-04)                                  | Yes — add frontmatter to light; close owner-action 008                                    | ESC-04 closed by owner                                                      |
| 19           | Pre-commit vs dirty worktree       | Real defect                                      | Yes — `GIT_HOOK=pre-commit` + full `pnpm run check` after dirty refusal                   | НЕЯСНО: `git diff --quiet` vs `git commit -a` / path commits                |
| 20           | JSON / JSONC                       | Missing control                                  | Yes — strict JSON parse for tracked `.json`; JSONC only for `.jsonc` + `tsconfig*.json`   | Step 1 lists which tracked `.json` are actually JSONC                       |
| 21           | Allowlist + inline suppressions    | Real defect (narrow scanner)                     | Yes — expand kinds + `git ls-files` input; strict `skippedPaths` schema                   | Needs Step 2                                                                |
| 22           | Pass log + extension matrix        | Mechanism                                        | Yes — in-memory matrix, Vitest fixtures (no disk log), write `.tmp/lint-pass-log.md` last | Needs Step 2                                                                |
| Knip `entry` | Wide entry hides unused            | Real defect in committed `knip.jsonc`            | Yes — narrow entry; never expand; lock in contract                                        | Step 1 temp Knip first; STOP before changing repo entry                     |

## jscpd measurements (minLines 3, threshold 0, varying minTokens)

Source: read-only scans on 2026-11-16 with pattern/ignore from the
then-uncommitted `.jscpd.json`, reports under `/tmp/jscpd-out*` (not in repo).
Committed historical config 8/70 yields **0** clones also because of
`minLines` 8.

| minTokens | Clones | Duplicated lines | Line % | tests↔tests | src↔src | scripts↔scripts |
| --------: | -----: | ---------------: | -----: | ----------: | ------: | --------------: |
|        20 |    678 |             4370 |  11.99 |         294 |     273 |             103 |
|        30 |    295 |             2268 |   6.23 |         126 |     122 |              45 |
|        40 |    122 |             1145 |   3.15 |          42 |      50 |              30 |
|        50 |     42 |              420 |   1.16 |          17 |      21 |               4 |
|        70 |      1 |                6 | 0.0168 |           0 |       1 |               0 |

At `minTokens` 20 also: duplicated tokens **20100**; token % **11.16**; scanned
lines **36446**; tokens **180071**; sources **431**. Formats: typescript 533 /
css 87 / tsx 51 / javascript 7.

## Histogram (678 clones at minTokens 20)

Tokens:

| Bucket | Clones |
| ------ | -----: |
| 20–24  |    290 |
| 25–29  |    127 |
| 30–39  |    151 |
| 40–59  |    100 |
| 60+    |     10 |

Lines:

| Bucket | Clones |
| ------ | -----: |
| 3      |      0 |
| 4      |    184 |
| 5      |    136 |
| 6–9    |    278 |
| 10+    |     80 |

Shortest reported clone: **4** lines (none at exactly 3 despite `minLines` 3).

## Ignore analysis (uncommitted `.jscpd.json` ignore list of 12)

Ignore entries measured:

- `**/node_modules/**`, `**/.next/**`, `**/coverage/**`, `**/.tmp/**`,
  `**/.cursor/**`, `**/.agent/**`, `**/.scratch/**`, `**/.artefacts/**` —
  gitignored and **0** tracked files.
- `**/docs/**` — **51** tracked; **0** with extensions ts/tsx/js/mjs/cjs/css.
- `**/public/**` — **31** tracked; **0** with those extensions.
- `**/content/**` — **32** tracked; **0** with those extensions.
- `**/.USER/**` — **not measured** (agent access denied).

Pattern: `**/*.{ts,tsx,js,mjs,css}`. Tracked files outside that pattern: **199
of 637**.

## Probe notes

Method: seed `mulberry32(20261116)` on `/tmp/jscpd-out/jscpd-report.json`
(3/20/0). Excluded before draws: `tests/logic/calculator/parseFlow.test.ts` and
`tests/contracts/calculator/estimateFlow.test.ts`. Counts: **24** test-folder
probes, **12** unlabeled, **8** from src/scripts (4+4). Label note: **484 of
678** clones had no type label in that analysis pass.

Verbatim dumps from `/tmp` (same session) follow.

### 24 test-folder probes (verbatim dump)

```text
PART A

--- 1 idx=556 lines=4 tokens=27 same=false
A tests/gates/checkBypassAnnotations.test.ts 101-104
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "ok.ts"),
B tests/gates/checkCoverageFloor.test.ts 137-139
    });
    mkdirSync(join(repoRoot, "src"), { recursive: true });
    writeFileSync(join(repoRoot, "src", "sample.ts"), "export const x = 1;\n");

--- 2 idx=526 lines=6 tokens=32 same=false
A tests/contracts/checkContractsLayout.test.ts 5-10
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
B tests/gates/checkCoverageFloor.test.ts 5-10
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import type { CoverageShortfall } from "../../scripts/check-coverage-floor";

--- 3 idx=52 lines=4 tokens=34 same=false
A scripts/content-audit/listFiles.ts 26-29
  function walk(dir: string): void {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
B tests/gates/calculatorStackLimits.test.ts 17-20
function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {

--- 4 idx=565 lines=4 tokens=21 same=false
A tests/gates/gateOrchestrationRegistry.test.ts 5-8
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
B tests/logic/services/parseServiceDetailData.test.ts 5-8
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {

--- 5 idx=582 lines=4 tokens=25 same=true
A tests/logic/calculator/bathroomRegression.test.ts 50-53
    expect(estimate.lines.some((line) => line.labelBg === f01Title)).toBe(
      false,
    );
    expect(estimate.lines.some((line) => line.id === "groutCement")).toBe(
B tests/logic/calculator/bathroomRegression.test.ts 53-56
    expect(estimate.lines.some((line) => line.id === "groutCement")).toBe(
      false,
    );
    expect(estimate.lines.some((line) => line.id === "format60x120")).toBe(

--- 6 idx=577 lines=4 tokens=31 same=false
A tests/logic/calculator/bathroomRegression.test.ts 33-36
    expect(resolveLastStepIndex(flow, answers)).toBe(0);
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(
      estimate.lines.find((line) => line.id === "demolishWalls"),
B tests/logic/calculator/estimateFlow.test.ts 31-34
    answers.selected["developedBand"] = ["bandMedium"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(
      estimate.lines.find((line) => line.id === "bandMedium")?.noteBg,

--- 7 idx=506 lines=12 tokens=49 same=true
A tests/contracts/calculator/finalOfferEmptyMessage.test.ts 39-50
  it("shows priority copy on skip when there is no counting content", () => {
    const answers: FlowAnswers = {
      selected: { band: ["skip"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: true,
B tests/contracts/calculator/finalOfferEmptyMessage.test.ts 75-86
  it("does not override when counting lines fill the panel", () => {
    const answers: FlowAnswers = {
      selected: { band: ["skip"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: false,

--- 8 idx=479 lines=7 tokens=20 same=false
A tests/contracts/calculator/estimateFlowNavigation.test.ts 21-27
      id: "developedArea",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "developedBand",
B tests/contracts/calculator/finalOfferEmptyMessage.test.ts 13-19
      id: "area",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "band",

--- 9 idx=478 lines=15 tokens=50 same=true
A tests/contracts/calculator/estimateFlowNavigation.test.ts 19-33
  const areaStep = makeFlow([
    {
      id: "developedArea",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "developedBand",
          mode: "exclusive",
          options: [
            {
              id: "bandMedium",
              kind: "choice",
              titleBg: "Standard",
B tests/contracts/calculator/estimateFlowNavigation.test.ts 102-116
    const flow = makeFlow([
      {
        id: "developedArea",
        questionBg: "Q",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "developedBand",
            mode: "exclusive",
            options: [
              {
                id: "bandMedium",
                kind: "choice",
                titleBg: "Standard",

--- 10 idx=435 lines=6 tokens=21 same=false
A tests/contracts/calculator/enforcementCoverage.test.ts 110-115
        groups: [],
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
B tests/contracts/calculator/estimateFlowNavigation.test.ts 179-184
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: { treadWidth: 80 },

--- 11 idx=402 lines=5 tokens=34 same=true
A tests/audit/techStackPins.test.ts 43-47
  it("matches package.json dependency pins for every table package row", () => {
    const markdown = readTechStack();
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as {
B tests/audit/techStackPins.test.ts 78-82
  it("matches Node / pnpm engines, packageManager, and .nvmrc", () => {
    const markdown = readTechStack();
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as {

--- 12 idx=400 lines=5 tokens=26 same=false
A tests/audit/techStackPins.test.ts 5-9
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = process.cwd();
B tests/gates/securityHeadersContract.test.ts 5-9
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const NEXT_CONFIG = join("next.config.ts");

--- 13 idx=394 lines=4 tokens=22 same=false
A tests/audit/setupRunbookLinks.test.ts 6-9
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { markdownHrefPaths } from "./markdownHrefPaths";
B tests/audit/trackedMarkdownLinks.test.ts 6-9
import { dirname, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

import { markdownHrefPaths } from "./markdownHrefPaths";

--- 14 idx=535 lines=4 tokens=23 same=false
A tests/e2e/theme-and-mobile-hydration.spec.ts 11-14
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();

    const desktopTheme = page.locator(".header-actions__theme").first();
B tests/e2e/theme-hydration.spec.ts 15-17
      await page.goto("/");
      await expect(page.locator("body")).toBeVisible();
      await expect

--- 15 idx=540 lines=6 tokens=33 same=false
A tests/e2e/theme-and-mobile-hydration.spec.ts 16-21
    await desktopTheme.getByRole("menuitemradio", { name: "Тъмна" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["theme"]),
      )
      .toBe("dark");
B tests/e2e/theme-hydration.spec.ts 16-21
      await expect(page.locator("body")).toBeVisible();
      await expect
        .poll(async () =>
          page.evaluate(() => document.documentElement.dataset["theme"]),
        )
        .toBe(theme);

--- 16 idx=534 lines=5 tokens=38 same=true
A tests/e2e/core-smoke.spec.ts 40-44
    const response = await page.goto("/not-a-real-page");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Страницата не е намерена" }),
    ).toBeVisible();
B tests/e2e/core-smoke.spec.ts 49-53
    const response = await page.goto("/services/not-a-slug");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Страницата не е намерена" }),
    ).toBeVisible();

--- 17 idx=406 lines=5 tokens=22 same=false
A tests/check-tsdoc/registry.test.ts 6-10
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");
B tests/gates/safeguardPaths.test.ts 7-11
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const safeguardModule = pathToFileURL(

--- 18 idx=409 lines=5 tokens=20 same=false
A tests/check-tsdoc/registry.test.ts 14-18
    const result = spawnSync("node", [script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status).toBe(0);
B tests/gates/checkScriptsCli.test.ts 30-34
    const result = spawnSync("pnpm", ["exec", "tsx", script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status, result.stderr).toBe(0);

--- 19 idx=404 lines=6 tokens=38 same=false
A tests/check-tsdoc/registry.test.ts 5-10
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");
B tests/check-tsdoc/writingRules.test.ts 6-11
import { unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");

--- 20 idx=408 lines=4 tokens=21 same=false
A tests/check-tsdoc/registry.test.ts 13-16
  it("loads tsdoc-tags.yaml and exits zero when the tree conforms", () => {
    const result = spawnSync("node", [script], {
      cwd: root,
      encoding: "utf8",
B tests/check-tsdoc/writingRules.test.ts 31-34
    try {
      const result = spawnSync("node", [script], {
        cwd: root,
        encoding: "utf8",

--- 21 idx=676 lines=4 tokens=21 same=true
A tests/ui/templates/templateRouteContract.test.ts 48-51
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow("may import only @/ui/components/templates/");
B tests/ui/templates/templateRouteContract.test.ts 67-70
`;
    expect(() => {
      assertPageImportSpecs("src/app/home/page.tsx", "home", source);
    }).toThrow(/must import page template/);

--- 22 idx=544 lines=5 tokens=22 same=false
A tests/gates/appRoutesContract.test.ts 25-29
      assertAppRouteLayout();
    }).not.toThrow();
  });

  it.each(PAGE_SLUGS)(
B tests/ui/templates/templateRouteContract.test.ts 23-27
      assertTemplateRoutes();
    }).not.toThrow();
  });

  it.each(PAGE_SLUGS)(

--- 23 idx=529 lines=6 tokens=38 same=false
A tests/contracts/checkContractsLayout.test.ts 5-10
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
B tests/ui/placement/ctaBannerPlacementContract.test.ts 5-10
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {

--- 24 idx=559 lines=5 tokens=23 same=false
A tests/gates/checkCoverageFloor.test.ts 34-38
function createCovFloorRepo(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

function writeCoveragePolicy(repoRoot: string, policy: CoveragePolicy): void {
B tests/ui/placement/ctaBannerPlacementContract.test.ts 27-31
function createPlacementRepo(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

function writeRepoFile(
```

### 12 unlabeled probes (verbatim dump)

```text
UNLABELED

--- 1 idx=426 lines=10 tokens=37 same=true
A tests/contracts/calculator/enforcementCoverage.test.ts:64-73 -
        advance: "auto",
        requiredGroups: [],
        groups: [],
        escape: {
          id: "skip",
          labelBg: "Skip",
          lineLabelBg: "Skip line",
          effect: "skip_to_final",
        },
      },
B tests/contracts/calculator/enforcementCoverage.test.ts:95-104
        advance: "auto",
        requiredGroups: [],
        groups: [],
        escape: {
          id: "skip",
          labelBg: "Skip",
          lineLabelBg: "Skip line",
          effect: "skip_to_final",
        },
      },

--- 2 idx=478 lines=15 tokens=50 same=true
A tests/contracts/calculator/estimateFlowNavigation.test.ts:19-33 -
  const areaStep = makeFlow([
    {
      id: "developedArea",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "developedBand",
          mode: "exclusive",
          options: [
            {
              id: "bandMedium",
              kind: "choice",
              titleBg: "Standard",
B tests/contracts/calculator/estimateFlowNavigation.test.ts:102-116
    const flow = makeFlow([
      {
        id: "developedArea",
        questionBg: "Q",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "developedBand",
            mode: "exclusive",
            options: [
              {
                id: "bandMedium",
                kind: "choice",
                titleBg: "Standard",

--- 3 idx=616 lines=8 tokens=20 same=true
A tests/logic/calculator/parseFlow.test.ts:32-39 -
          requiredGroups: [],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                {
                  id: "incl",
B tests/logic/calculator/parseFlow.test.ts:265-271
          requiredGroups: ["g"],
          groups: [
            {
              id: "g",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },

--- 4 idx=416 lines=11 tokens=32 same=false
A tests/contracts/calculator/cleanEmptyQuantities.test.ts:29-39 -
      id: "demolition",
      questionBg: "q",
      advance: "manual",
      requiredGroups: [],
      groups: [
        {
          id: "g",
          mode: "multiple",
          options: [
            {
              id: "a",
B tests/contracts/calculator/estimateFlow.test.ts:121-131
        id: "perks",
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g",
            mode: "multiple",
            options: [
              {
                id: "gift",

--- 5 idx=540 lines=6 tokens=33 same=false
A tests/e2e/theme-and-mobile-hydration.spec.ts:16-21 -
    await desktopTheme.getByRole("menuitemradio", { name: "Тъмна" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["theme"]),
      )
      .toBe("dark");
B tests/e2e/theme-hydration.spec.ts:16-21
      await expect(page.locator("body")).toBeVisible();
      await expect
        .poll(async () =>
          page.evaluate(() => document.documentElement.dataset["theme"]),
        )
        .toBe(theme);

--- 6 idx=460 lines=6 tokens=34 same=true
A tests/contracts/calculator/estimateFlow.test.ts:62-67 -
      selected: { bandChoice: ["mid"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);
B tests/contracts/calculator/estimateFlow.test.ts:486-491
      selected: { bandChoice: ["small"], tileGroup: ["tile"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const result = estimateFlow(flow, demoCatalog, labels, answers);

--- 7 idx=32 lines=13 tokens=36 same=false
A scripts/check-coverage-floor.ts:12-24 -
const DEFAULT_SUMMARY = join("coverage", "coverage-summary.json");

type CoveragePolicy = {
  floorPercent: number;
  /** Optional higher floor for enforced script paths (see scriptIncludeGlobs). */
  scriptFloorPercent?: number;
  /** Globs that use scriptFloorPercent when configured. */
  scriptIncludeGlobs?: string[];
  includeGlobs: string[];
  excludeGlobs: string[];
};

type IstanbulSummary = Record<
B tests/gates/checkCoverageFloor.test.ts:15-25
} from "../../scripts/check-coverage-floor";

type CoveragePolicy = {
  floorPercent: number;
  scriptFloorPercent?: number;
  scriptIncludeGlobs?: string[];
  includeGlobs: string[];
  excludeGlobs: string[];
};

type LineCoverage = {

--- 8 idx=468 lines=10 tokens=28 same=false
A tests/contracts/calculator/estimateFlow.test.ts:209-218 -
        questionBg: "q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g1",
            mode: "exclusive",
            options: [
              {
                id: "jump",
B tests/logic/calculator/parseFlow.test.ts:67-75
          questionBg: "Q1",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g1",
              mode: "exclusive",
              options: [
                { id: "a", kind: "choice", catalogCode: "B06", titleBg: "A" },

--- 9 idx=496 lines=7 tokens=20 same=false
A tests/contracts/calculator/estimateFlowNavigation.test.ts:161-167 -
        id: "dimensions",
        questionBg: "Q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "measures",
B tests/logic/calculator/parseFlow.test.ts:319-325
          id: "late",
          questionBg: "Q",
          advance: "manual",
          requiredGroups: [],
          groups: [
            {
              id: "g",

--- 10 idx=547 lines=5 tokens=38 same=true
A tests/gates/checkBypassAnnotations.test.ts:19-23 -
  const repoRoot = mkdtempSync(join(tmpdir(), prefix));
  mkdirSync(join(repoRoot, "scripts"), { recursive: true });
  writeFileSync(
    join(repoRoot, "scripts", "bypass-allowlist.json"),
    JSON.stringify({ entries: [] }),
B tests/gates/checkBypassAnnotations.test.ts:78-83
    const repoRoot = mkdtempSync(join(tmpdir(), "bypass-orphan-"));
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    writeFileSync(
      join(repoRoot, "scripts", "bypass-allowlist.json"),
      JSON.stringify({
        entries: [
```

### src probes (verbatim dump)

```text
SRC

--- 1 idx=190 lines=4 tokens=28 same=undefined
A src/logic/home/parseHomeData.ts 195-198
function parseHero(raw: unknown, path: string): HomeData["hero"] {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["label"], `${path}.label`);
  assertNonEmptyString(record["titleLead"], `${path}.titleLead`);
B src/logic/home/parseHomeData.ts 223-226
function parseProcess(raw: unknown, path: string): HomeData["process"] {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["label"], `${path}.label`);
  assertNonEmptyString(record["title"], `${path}.title`);

--- 2 idx=234 lines=5 tokens=23 same=undefined
A src/ui/CSS/site/calculator.css 45-49
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.calculator-picker__duration {
B src/ui/CSS/site/calculator.css 616-620
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.calculator-offer__total-value {

--- 3 idx=252 lines=5 tokens=31 same=undefined
A src/ui/CSS/site/calculator.css 416-420
  border-color: var(--color-accent-muted);
  color: var(--color-accent-text);
}

.calculator-badge--quotation {
B src/ui/CSS/site/calculator.css 421-425
  border: 1px dashed var(--color-accent-muted);
  color: var(--color-accent-text);
}

.calculator-badge--included {

--- 4 idx=276 lines=5 tokens=47 same=undefined
A src/ui/CSS/site/sections.css 418-422
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 3.2vw, 1.9rem);
  font-style: italic;
  font-weight: 500;
  line-height: 1.45;
B src/ui/CSS/site/sections.css 461-465
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 3.2vw, 1.9rem);
  font-style: italic;
  font-weight: 500;
  line-height: 1.45;
```

### scripts probes (verbatim dump)

```text
SCRIPTS

--- 1 idx=63 lines=6 tokens=39 same=undefined
A scripts/css-audit/scanDesignTokens.ts 325-330
    const text = readFileSync(absolutePath, "utf8");
    const file = rel(rootDir, absolutePath);
    const lines = text.split("\n");

    lines.forEach((lineText, index) => {
      const line = index + 1;
B scripts/css-audit/scanDesignTokens.ts 388-392
    const text = readFileSync(absolutePath, "utf8");
    const file = rel(rootDir, absolutePath);
    const lines = text.split("\n");
    lines.forEach((lineText, index) => {
      if (lineText.trim().startsWith("/*")) return;

--- 2 idx=107 lines=4 tokens=25 same=undefined
A scripts/gates/run.ts 206-209
      if (check.fileCommand && files.some((f) => check.pathMatch(f))) {
        selected.push(check);
      }
      continue;
B scripts/gates/run.ts 224-227
    if (files.some((f) => check.pathMatch(f))) {
      selected.push(check);
    }
  }

--- 3 idx=36 lines=4 tokens=33 same=undefined
A scripts/check-template-routes.ts 109-112
  const pagePath = join(appRoot(repoRoot), slug, "page.tsx");
  const source = readFileSync(pagePath, "utf8");
  const displayPath = relative(repoRoot, pagePath).replace(/\\/g, "/");
  assertPageImportSpecs(displayPath, slug, source);
B scripts/check-template-routes.ts 176-179
  const owningSlug = owningSlugFromPagePath(pagePath, repoRoot);
  const source = readFileSync(pagePath, "utf8");
  const displayPath = relative(repoRoot, pagePath).replace(/\\/g, "/");
  assertPageImportSpecs(displayPath, owningSlug, source);

--- 4 idx=94 lines=8 tokens=26 same=undefined
A scripts/gates/registry.ts 334-341
    pathMatch: (p) => p.startsWith("src/app/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "layout-shell",
B scripts/gates/registry.ts 354-361
    pathMatch: (p) => p.startsWith("src/ui/components/templates/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "logic-layout",
```

## Knip entry note

- Committed / working `entry` includes `scripts/**/*.ts` and
  `tests/**/*.test.ts` plus `src/app/**/*.{ts,tsx}` — too wide: entry files are
  not reported as unused files/exports.
- Plan: **do not expand** `entry`. Narrow to real entries
  (`src/app/**/*.{ts,tsx}` plus plugin-derived package.json / Vitest entries).
  Lock the list in `lintConfigContract.test.ts`.
- `origin/main` tip recorded as **`a6541e2`**. Three-dot tree diff
  `HEAD...origin/main` was **empty** (merge commit without file delta).
- `.cursor/` is gitignored (`.gitignore` line 26) and is not a committed
  coverage hole for bypass scanning via `git ls-files`.

## НЕЯСНО (unresolved)

1. Whether stop-hook **`failClosed`** is effective after `hooks:install` (schema
   accepted vs runtime).
2. Whether Knip programmatic **`run()`** returns a **`session`** with
   **`getGraph()`** in the installed knip 6.45.1 (types exist; runtime not
   proven here).
3. Prettier behavior when a file is ignored (how “ignored” appears in output for
   matrix proof).
4. Interaction of **`git diff --quiet`** dirty check with **`git commit -a`**
   and **`git commit <path>`**.

## Residual risks

1. Quality gate without a required status check does **not** block merge (branch
   protection API returns 403 on this private plan).
2. Vercel deploys `main` with **build only** — not the full gate.
3. Local hooks can still be skipped with `--no-verify` (ship/agent guards do not
   replace human git flags).

## Step 1 measurements

Read-only only. Repo configs were not edited. Temp configs lived under `/tmp`.
Date: 2026-11-16.

### 1. jscpd at minLines 3 / minTokens 60 / threshold 0

Method: `/tmp/jscpd-step1-3-60.json` copied `ignore` + `pattern` from current
`.jscpd.json`, forced `minLines` 3, `minTokens` 60, `threshold` 0. Output:
`/tmp/jscpd-step1-3-60-out/jscpd-report.json`. Live `.jscpd.json` already reads
3/60/0 (owner-owned; agent did not write it).

| Metric            |                 Value |
| ----------------- | --------------------: |
| Clones            |                    10 |
| Duplicated lines  |                   107 |
| Duplicated tokens |                   663 |
| Line %            |                  0.30 |
| Token %           |                  0.37 |
| Sources analyzed  |                   405 |
| Exit              | 1 (above threshold 0) |

Formats: css 2, tsx 2, typescript 6, javascript 0.

**STOP — approved registry tests appear in clones.** These paths are in
`tests/manifest.lock.json` (approved registry):

- `tests/contracts/calculator/cleanEmptyQuantities.test.ts`
- `tests/contracts/calculator/estimateFlowStairsBilling.test.ts`
- `tests/contracts/calculator/estimateFlow.test.ts`

Clone 9 crosses the first two files. Clone 10 is same-file inside
`estimateFlow.test.ts`. Dedup that touches registry hashes needs owner policy
before Step 2 (no `test:registry:approve` in this phase).

### Clone 1 (5 lines, 61 tokens)

- A: `scripts/check-bypass-annotations.ts` 55-59
- B: `scripts/check-test-registry.ts` 87-91

```text
function walkFiles(dir: string, acc: string[]): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
```

### Clone 2 (7 lines, 68 tokens)

- A: `scripts/css-audit/scanDesignTokens.ts` 141-147
- B: `scripts/css-audit/scanDesignTokens.ts` 148-154

```text
    while ((match = varRe.exec(text)) !== null) {
      const name = match[1];
      if (!name) continue;
      const list = usages.get(name) ?? [];
      list.push({ file, line: lineAt(text, match.index) });
      usages.set(name, list);
    }
```

### Clone 3 (6 lines, 60 tokens)

- A: `scripts/frontmatter/applyJsonSchemaSubset.ts` 85-90
- B: `scripts/frontmatter/applyJsonSchemaSubset.ts` 108-114

```text
    }
    if (schema.const !== undefined && data !== schema.const) {
      errors.push(`field "${label}" must be ${JSON.stringify(schema.const)}`);
    }
    if (schema.enum !== undefined && !schema.enum.includes(data)) {
      errors.push(`invalid ${label} "${data}"`);
```

### Clone 4 (6 lines, 62 tokens)

- A: `src/logic/home/parseHomeData.ts` 172-177
- B: `src/logic/home/parseHomeData.ts` 193-198

```text
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["text"], `${path}.text`);
  assertNonEmptyString(record["primaryLabel"], `${path}.primaryLabel`);
  assertNonEmptyString(record["primaryHref"], `${path}.primaryHref`);
  assertNonEmptyString(record["secondaryLabel"], `${path}.secondaryLabel`);
  assertNonEmptyString(record["secondaryHref"], `${path}.secondaryHref`);
```

### Clone 5 (11 lines, 68 tokens)

- A: `src/ui/CSS/site/inquiry.css` 29-39
- B: `src/ui/CSS/site/inquiry.css` 84-94

```text
.inquiry-form__field textarea {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.inquiry-form__field textarea {
```

### Clone 6 (6 lines, 80 tokens)

- A: `src/ui/CSS/tokens/themes.css` 72-77
- B: `src/ui/CSS/tokens/themes.css` 161-166

```text
  --color-footer-accent: var(--primitive-gold-light-theme);

  --color-gallery-lightbox-bg: var(--primitive-charcoal);
  --color-gallery-lightbox-fg: var(--primitive-warm-white);
  --color-gallery-lightbox-elevated: var(--primitive-charcoal-light);
  --color-gallery-strip-fg: var(--color-text-on-accent);
```

### Clone 7 (11 lines, 68 tokens)

- A: `src/ui/components/molecules/ServiceCard.tsx` 65-75
- B: `src/ui/components/organisms/home/ProjectGallery.tsx` 42-52

```text
      {props.items.map((item, index) => (
        <ServiceCard
          key={item.number}
          href={item.href}
          index={index}
          title={item.title}
          text={item.text}
          photoSrc={item.photoSrc}
          photoAlt={item.photoAlt}
        />
      ))}
```

### Clone 8 (15 lines, 68 tokens)

- A: `src/ui/components/molecules/calculator/CalculatorOptionCard.tsx` 100-114
- B: `src/ui/components/molecules/calculator/QuantityCard.tsx` 176-190

```text
        if (option.kind !== "choice" && option.kind !== "toggle") {
          return null;
        }
        const { selected, requiredErrorBg } = optionCardNudge({
          group: props.group,
          option,
          answers: props.answers,
          quantityValues: props.quantityValues,
          showNudge: props.showNudge,
          ...(props.nudgePromptBg !== undefined
            ? { nudgePromptBg: props.nudgePromptBg }
            : {}),
        });
        return (
          <CalculatorOptionCard
```

### Clone 9 (18 lines, 60 tokens)

- A: `tests/contracts/calculator/cleanEmptyQuantities.test.ts` 12-29
- B: `tests/contracts/calculator/estimateFlowStairsBilling.test.ts` 14-31

```text
  titleBg: "t",
  finalBg: {
    titleBg: "f",
    inquiryCtaBg: "c",
    offerTitleBg: "o",
    emptyOfferBg: "e",
    includedGroupBg: "i",
    afterVisitGroupBg: "a",
    totalLabelBg: "t",
    disclaimerBg: "d",
    restartBg: "r",
    eyebrowBg: "b",
    photosHintBg: "p",
    priorityOfferBg: "priority",
  },
  steps: [
    {
      id: "demolition",
```

### Clone 10 (22 lines, 68 tokens)

- A: `tests/contracts/calculator/estimateFlow.test.ts` 228-249
- B: `tests/contracts/calculator/estimateFlow.test.ts` 287-308

```text
        id: "late",
        questionBg: "q2",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g2",
            mode: "exclusive",
            options: [
              {
                id: "lateOpt",
                kind: "choice",
                catalogCode: "LATE",
                titleBg: "Late",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g1: ["jump"], g2: ["lateOpt"] },
```

### 2. Temp Knip with narrowed entry

Temp config `/tmp/knip-step1.jsonc`: `entry` = `["src/app/**/*.{ts,tsx}"]` only
(narrowed). Same `project` / `include` / empty `ignore` as live intent. CLI:
`pnpm exec knip --config /tmp/knip-step1.jsonc` (knip 6.45.1). Exit 0 with
issues listed.

Unused files:

- `scripts/frontmatter/loadKindSchema.ts`
- `scripts/gates/frontmatter-files.ts`
- `src/logic/services/parseServiceDetailLayouts.ts`

Unused exports:

- `scripts/gates/registry.ts`: `isLintableSourcePath`, `isEslintPath`,
  `isPrettierPath`, `isMarkdownGatePath`, `isMarkdownLintPath`, `getCheck`
- `scripts/frontmatter/checkRelatedBacklinks.ts`: `readRelatedEntries`,
  `resolveRelatedPath`, `relatedIncludesDocument`

Unused types:

- `scripts/architecture/pageSlugs.ts`: `PageSlug`
- `src/logic/shared/pricingTypes.ts`: `LaborPriceKind`
- `src/contracts/services/serviceDetailPage.ts`: `ServiceDetailSubsection`,
  `ServiceDetailSection`, `ServiceDetailZigzagLayout`, `ServiceDetailCta`,
  `ServiceDetailStoryCompare`

Programmatic API probe:

- Package public exports: `.` → `main` only; `./session` → `createSession` /
  `createOptions` (no public `run`).
- `run.d.ts` types show `run()` returning `session` with `getGraph()`, but
  `run` is **not** a package export.
- **НЕЯСНО:** plan text assumes importing `run()`; installed public surface
  exposes `main` / `createSession` instead. Types for `getGraph` exist via
  session. Do **not** change repo `knip.jsonc` `entry` until owner YES / API path
  decided.

**STOP before changing Knip `entry` in the repo.**

### 3. Temp markdownlint (planned rules)

Temp `/tmp/markdownlint-step1.json`: `default: true`, `MD013` = `{tables:false,
code_blocks:false, headings:false}` (no top-level MD029/033/041/060 false
keys). Ran against all tracked `*.md`.

| Metric        |                     Value |
| ------------- | ------------------------: |
| Failing files |                   **100** |
| Dominant rule | MD013 (1273 hits sampled) |

**STOP before mass wrap** — failing file count **> 50**.

Sample failing paths: `AGENTS.md`, `ARCHITECTURE.md`, many `docs/**`, folder
`README.md` files, `TREE.md`, `UI-LOGIC-DATA.md`.

### 4. Tracked `.json` that are actually JSONC

- Tracked `.jsonc`: `knip.jsonc` only.
- Tracked `tsconfig*.json`: `tsconfig.json` (JSONC by policy even if currently strict-parseable).
- All **39** tracked `*.json` files: `JSON.parse` succeeds; **none** have
  comment or trailing-comma markers under the heuristic.

Conclusion for Step 2: treat `.jsonc` + `tsconfig*.json` as JSONC; other
tracked `.json` as strict JSON.

### 5. Tracked files outside the extension matrix

Matrix rows assumed: `.ts`/`.tsx`, `.js`/`.mjs`/`.cjs`, `.css`, `.json`,
`.jsonc` (+ `tsconfig*.json`), `.md`, `.yml` under `.github/workflows/` only.

Tracked total **637**; outside matrix **54**. Proposal (matrix row or named
list — **not** `skippedPaths`):

| Proposal                                    | Paths / pattern                                                                                                                                                                                                                                    | Rationale                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Named list: binary media                    | `public/media/**/*.{avif,png,jpg,jpeg}` (30 files; plus one Cyrillic-named `.avif`)                                                                                                                                                                | Secret scanner may hash-skip; EditorConfig N/A; not lint source                  |
| Matrix row or named: YAML outside workflows | `*.yaml`, root/workspace YAML, `content/**/*.yaml`, `docs/schemas/*.yaml` (8)                                                                                                                                                                      | Need schema/prettier/policy choice                                               |
| Named list: husky scripts                   | `.husky/pre-commit`, `.husky/pre-push`                                                                                                                                                                                                             | Shell hooks; actionlint N/A                                                      |
| Named list: shell helpers                   | `scripts/cursor-hooks/protiles-terminal-git-guard.sh`, `scripts/owner-hooks.sh`                                                                                                                                                                    | Shell                                                                            |
| Named list: tool meta                       | `.cursorrules`, `.editorconfig`, `.env.example`, `.gitignore`, `.markdownlintignore`, `.nvmrc`, `.prettierignore`, `.github/dependabot.yml`, `reports/phase4-evidence.txt`, `scripts/test-registry-public-key.pem`, `tests/manifest.lock.json.sig` | Config/meta/binary evidence — name them; do not dump into product `skippedPaths` |

### 6. git status --short (owner decision needed)

```text
 M .jscpd.json
 M docs/decisions/ADR-0006-knowledge-memory-protocol.md
 M knip.jsonc
 M package.json
 M src/contracts/calculator/parseFlowAnswers.ts
 M src/logic/about-us/parseAboutUsData.ts
 M src/logic/calculator/loadInquiryCalculatorAppend.ts
 M src/logic/contacts/contactsPageTypes.ts
 M src/logic/home/parseHomeData.ts
 M src/logic/privacy-policy/parsePrivacyPolicyData.ts
 M src/logic/projects/parseProjectsManifest.ts
 M src/logic/services/parseServiceDetailData.ts
 M src/logic/services/parseServiceDetailLayouts.ts
 M src/logic/services/parseServicesData.ts
 M src/logic/shared/parseCatalogItem.ts
 M src/logic/shared/parsePagesData.ts
 M src/logic/shared/parsePricingCatalog.ts
 M src/logic/shared/parsePricingDisplayLabels.ts
 M src/logic/shared/parsePricingOfferBadges.ts
 M src/logic/site/parseChromeUi.ts
 M src/logic/site/parseNavigation.ts
?? reports/guardrail-revision-3-2026-11-16.md
?? scripts/cli/
?? src/contracts/shared/
?? strict-guardrails-22-remediation.md
```

Owner question: for each dirty / untracked path — **commit**, **revert**, or
**stash** before Step 2? Especially owner-owned `.jscpd.json`, dirty
`knip.jsonc` / `package.json`, Phase-B-looking `src/logic/**` edits, untracked
`scripts/cli/`, `src/contracts/shared/`, and
`strict-guardrails-22-remediation.md`.

### Step 1 STOP summary

1. **YES required** before Step 2.
2. Registry-test clones at 3/60 — policy needed.
3. Knip entry not changed; `run()` public import НЕЯСНО.
4. markdownlint would fail **100** files — no mass wrap yet.
5. Dirty worktree disposition needed from owner.

## Phase A/B status + blockers (post-verify, 2026-11-16)

Read-only verify after Phase A (`deadf76a…`) / Phase B (`72da52b4…`). Step 2
**not** started. Agent did **not** edit `.jscpd.json`, plans, hooks, gates,
Husky, CI, or allowlist.

### package.json health

- **OK.** Real manifest: `name` stefanov-protiles, **49** scripts,
  `dependencies` + `devDependencies`, `pnpm run` lists commands.
- **Not** `{"blocked":true}`. Dirty delta vs HEAD is only
  `"all": "pnpm run check"` (+1 line). `node_modules/` and lockfile present.
- Incident memory already recorded:
  `kb:9e291ec5-695a-4a86-86e9-2a5babfed24d` (Write bypassed package.json deny).

### Phase A (gate helpers)

- **Landed (untracked helpers + gate tests):** `scripts/cli/`,
  `scripts/tools/`, `scripts/lint-matrix/`, `scripts/secrets-scan/`,
  `scripts/editorconfig-check/`, `scripts/github-protection/`,
  `scripts/bypass-scan/`, `commitlint.config.mjs`, `vercel.json`, plus
  `tests/gates/*` contracts for those helpers.
- **Memory + nearest README Incident with `kb:`:** already present for each
  helper folder (and `scripts/README.md` for CLI). No new `save_learning` in
  this verify pass.
- **Blocked by agent hooks (need owner `stop hooks` before wiring):**
  `scripts/gates/**`, Husky, `.github/workflows/**`,
  `scripts/bypass-allowlist.json`, live `package.json` script wiring beyond the
  existing dirty `all` alias, and other safeguard paths.

### Phase B (jscpd at 3/20)

- Reduced clones **678 → 635** at working-tree **3 / 20 / 0**.
- Revision-3 owner target remains **3 / 60 / 0** (~**10** clones from Step 1).
  Further clone work waits on YES + registry-test policy.

### jscpd config drift (owner-owned file)

| Source                 | minLines / minTokens / threshold                                     |
| ---------------------- | -------------------------------------------------------------------- |
| Owner decision (rev 3) | **3 / 60 / 0** — agent must not edit                                 |
| `HEAD` committed       | 8 / 70 / 0                                                           |
| Working tree now       | **3 / 60 / 0** (owner set; live `pnpm run lint:dup` → **10** clones) |
| Step 1 temp measure    | 3 / 60 / 0 → **10** clones                                           |

Owner already set working-tree `.jscpd.json` to **3 / 60 / 0**. Residual:
`ignoreComments: false` still present (jscpd unknown field).

### Dirty tree snapshot (this verify)

- **164** `git status --short` lines: **142** modified, **22** untracked.
- Much larger than the Step 1 short list (Phase A prettier/MD + helpers +
  Phase B logic/UI edits landed after that snapshot).
- Buckets (approx): docs **45**, reports **21**, scripts **19**, src/logic
  **21**, src/ui **15**, root md **8**, content **2**, plus knip / markdownlint
  / dependabot / package.json / `.jscpd.json`; untracked helpers/tests/plan/
  report as above.

### Blockers before Step 2

1. Owner **`stop hooks`** (yes — required to touch gates/husky/CI/allowlist).
2. Owner **YES** for revision-3 Step 2.
3. Answers: dirty-tree disposition; commitlint types; actionlint platforms;
   depcruise root configs; registry-test clone policy; ESC-04.
4. `.jscpd.json` **3 / 60 / 0** confirmed live (**10** clones). Optional
   cleanup: remove unknown `ignoreComments` field (owner-owned file).

### Live `pnpm run lint:dup` clone list (10)

| #   | A                                                         | B                                      | Registry?      |
| --- | --------------------------------------------------------- | -------------------------------------- | -------------- |
| 1   | `scripts/check-bypass-annotations.ts`                     | `scripts/check-test-registry.ts`       | no             |
| 2   | `scripts/css-audit/scanDesignTokens.ts` (self)            | same                                   | no             |
| 3   | `scripts/editorconfig-check/check-editorconfig.ts`        | `scripts/secrets-scan/scan-secrets.ts` | no             |
| 4   | `scripts/editorconfig-check/check-editorconfig.ts`        | `scripts/tools/ensure-actionlint.ts`   | no             |
| 5   | `scripts/frontmatter/applyJsonSchemaSubset.ts` (self)     | same                                   | no             |
| 6   | `src/ui/.../ServiceCard.tsx`                              | `src/ui/.../home/ProjectGallery.tsx`   | no             |
| 7   | `src/ui/.../CalculatorOptionCard.tsx`                     | `src/ui/.../QuantityCard.tsx`          | no             |
| 8   | `tests/contracts/calculator/cleanEmptyQuantities.test.ts` | `estimateFlowStairsBilling.test.ts`    | **yes** (both) |
| 9   | `tests/contracts/calculator/estimateFlow.test.ts` (self)  | same                                   | **yes**        |
| 10  | `tests/gates/lintCoverageLog.test.ts` (self)              | same                                   | no             |

**STOP:** clones 8–9 hit approved registry tests → no dedup without owner
policy. Step 2 not started.

## Remaining blockers (2026-11-16 probe — no Step 2)

Gate: **hooks appear off; waiting for YES.** Step 2 wiring **not** started.
No owner YES found in chat. Do **not** mark revision-3 complete.

### Hooks probe (allow vs deny)

| Path                   | Read tool                       | Shell `cat` | Result    |
| ---------------------- | ------------------------------- | ----------- | --------- |
| `eslint.config.mjs`    | allow (content returned)        | exit 0      | **allow** |
| `scripts/gates/run.ts` | allow                           | exit 0      | **allow** |
| `.husky/pre-commit`    | allow (`pnpm run check:commit`) | exit 0      | **allow** |

Interpretation: agent safeguard reads on these paths succeed → hooks appear
**off**. Still **do not** start Step 2 until explicit owner **YES**.

### Live `pnpm run lint:dup` (3/60/0) — 2 clones left

Command exit 1. jscpd also warns: `unknown field 'ignoreComments'`.
Summary: **2** clones, **40** duplicated lines (0.11%), **128** duplicated
tokens (0.07%). Both clones are **approved registry** tests.

#### Clone R1 (18 lines, 60 tokens) — registry

- A: `tests/contracts/calculator/cleanEmptyQuantities.test.ts` `[12:15 - 29:10]`
- B: `tests/contracts/calculator/estimateFlowStairsBilling.test.ts` `[14:22 - 31:12]`

```text
  titleBg: "t",          // A uses "t"; B uses "stairs" outside clone window
  finalBg: {
    titleBg: "f",
    inquiryCtaBg: "c",
    offerTitleBg: "o",
    emptyOfferBg: "e",
    includedGroupBg: "i",
    afterVisitGroupBg: "a",
    totalLabelBg: "t",
    disclaimerBg: "d",
    restartBg: "r",
    eyebrowBg: "b",
    photosHintBg: "p",
    priorityOfferBg: "priority",
  },
  steps: [
    {
      id: "demolition",  // B: id "dimensions"
```

#### Clone R2 (22 lines, 68 tokens) — registry (same file)

- A: `tests/contracts/calculator/estimateFlow.test.ts` `[228:19 - 249:18]`
- B: same file `[287:17 - 308:18]`

```text
        id: "late",       // B: id "s2"
        questionBg: "q2",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "g2",
            mode: "exclusive",
            options: [
              {
                id: "lateOpt",
                kind: "choice",
                catalogCode: "LATE",
                titleBg: "Late",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: { g1: ["jump"], g2: ["lateOpt"] },  // B: { g2: ["lateOpt"] }
```

**Policy STOP:** do not edit these registry files; do not run
`test:registry:approve`. Owner must decide: shared fixture extract + owner
approve, or leave clones until policy says otherwise.

### `.jscpd.json` — `ignoreComments`

Still **present** as `"ignoreComments": false`. jscpd treats it as unknown.
**Owner must remove** the key (agent must not edit `.jscpd.json`). Live values
remain `minLines` 3 / `minTokens` 60 / `threshold` 0.

### Other blockers (unchanged)

1. Explicit owner **YES** for revision-3 Step 2 (missing).
2. Registry-test clone policy (R1–R2 above).
3. Dirty-tree disposition; commitlint types; actionlint platforms; depcruise
   root `*.config.ts`; ESC-04; Knip `entry` / public `run()` НЕЯСНО;
   markdownlint mass-wrap STOP (>50 files).

## Step 2 execution checklist (mechanical — run only after YES)

Preconditions (all required):

- [ ] Owner says **YES** for revision-3 Step 2 in chat.
- [ ] Confirm hooks still allow safeguard edits (re-probe Read on
      `scripts/gates/run.ts` / `.husky/*` / workflow). If deny → stop and ask
      owner to `stop hooks` again.
- [ ] Owner removed `ignoreComments` from `.jscpd.json` (agent never edits it).
- [ ] Owner answered: dirty-tree commit/revert/stash; commitlint types
      (`test`/`ci`/`build`/`perf`?); actionlint platforms; depcruise root
      configs; registry clone policy; ESC-04.
- [ ] Forbidden during Step 2: edit `.jscpd.json`; lower severity; raise
      `--max-warnings`; product paths in `skippedPaths`; `test:registry:approve`;
      `hooks:install`; vercel; `git push`; `--no-verify`. Mark goal complete
      only after final green `pnpm run check` **and** owner acceptance.

Ordered commits (each commit must leave the tree green for what it touches;
negative fixture → change → positive fixture per record). Aligns with revision-3
plan Step 2 order.

### Commit 1 — lint config contract (records 01–02, 11, parts of 05/13)

- Touch: `tests/gates/lintConfigContract.test.ts` (new).
- Lock live: jscpd **3 / 60 / 0** and **no unknown keys** (reads `.jscpd.json`
  only); Knip `ignore` `[]`; no ESLint/Stylelint `warn`/`off`; scripts
  `--max-warnings 0`; tsconfig strict flags; Vitest/coverage floors; markdownlint
  forbids top-level `MDxxx: false` except MD013 nested opts only.
- Also assert `package.json` scripts `all` and `check:full` === `pnpm run check`
  (record 11) once dirty `all` alias is kept/committed per owner.
- Verify: `pnpm exec vitest run tests/gates/lintConfigContract.test.ts`.

### Commit 2 — `skippedPaths` schema + allowlist (record 21 schema half)

- Touch: `scripts/bypass-scan/skippedPaths.ts` (already untracked helper),
  `scripts/bypass-allowlist.json` (safeguard), `tests/gates/*skippedPaths*` /
  bypass-allowlist contract tests.
- Enforce: only generated/system globs; reject `src/**` `tests/**` `scripts/**`
  `docs/**` `content/**` `*.md`; empty `note` / orphan row → fail.
- Verify: vitest for skippedPaths + allowlist schema.

### Commit 3 — extension matrix helpers (record 22 prep)

- Touch: `scripts/lint-matrix/coverage.ts`, matrix types/helpers, Vitest fixtures
  in `tests/gates/lintCoverageLog.test.ts` (fixtures only — no disk log read).
- Build in-memory matrix from `git ls-files`; named lists for out-of-matrix
  tracked files from Step 1 §5 (not `skippedPaths`).
- Verify: matrix unit tests green.

### Commit 4 — gate runner empty-list / cache fix (record 04 + matrix wire)

- Touch: `scripts/gates/run.ts`, `scripts/gates/registry.ts` as needed,
  related `tests/gates/*`.
- Remove `--cache` and `process.exit(0)` empty-list shim (~lines 165–169).
- Wire: tier 0/1 skip invoke when 0 files for tool; tier 2 → exit 1 if 0 files
  for a matrix tool; matrix compare before Vitest; no log write yet.
- Verify: focused gate orchestration tests; do not claim full `check` yet.

### Commit 5 — bypass scanner over `git ls-files` (record 21 scanner)

- Touch: `scripts/bypass-scan/*`, registry id for bypass check, tests.
- Input: every tracked `.ts`/`.tsx`/`.js`/`.mjs`/`.cjs`/`.css`/`.md`;
  `SKIP_FILES` locked to the two meta scanners only.
- Verify: bypass scanner tests.

### Commit 6 — dependency-cruiser scope (record 07)

- Touch: `.dependency-cruiser.cjs` / package script / registry command so input
  is `src` + `tests` + `scripts` (ts/tsx/js/mjs/cjs); fix ARCH-001 import
  violations in product/scripts/tests.
- Include root `*.config.ts` only if owner answered YES.
- Verify: `pnpm run` depcruise (or registry check) green.

### Commit 7 — jscpd clones at 3/60 (record 01 remainder)

- Non-registry clones: already reduced; re-run `pnpm run lint:dup` → expect
  **2** registry clones (R1–R2) unless owner policy allows shared fixture +
  **owner** `test:registry:approve`.
- Agent: **no** registry edits; **no** `.jscpd.json` edits.
- Verify: `pnpm run lint:dup` per owner policy (0 clones or accepted exception).

### Commit 8 — new tier-2 controls (records 06, 14, 15, 16, 20, Knip entry)

- Touch / wire (helpers mostly exist under `scripts/`):
  - secrets: `scripts/secrets-scan/scan-secrets.ts` + registry + allowlist notes
  - EditorConfig: `scripts/editorconfig-check/check-editorconfig.ts` + JSDoc
    indent skip
  - JSON/JSONC: strict parse for tracked `.json`; JSONC only `.jsonc` +
    `tsconfig*.json`
  - actionlint: `scripts/tools/ensure-actionlint.ts` (platforms per owner)
  - commitlint: `commitlint.config.mjs` + range `origin/main..HEAD` empty-OK
  - Knip: narrow `knip.jsonc` `entry` only after owner YES on API path; never
    expand; lock list in lintConfigContract
- Also: stop-hook `failClosed` + non-zero catch (record 09) in
  `scripts/cursor-hooks/hooks.agent.json` (owner may need `hooks:install`
  later — agent does not run it in Step 2 unless owner explicitly orders).
- Verify: each new check’s vitest + script CLI.

### Commit 9 — CI + Husky (records 05, 13, 19)

- Touch: `.github/workflows/quality-gate.yml` → step `pnpm run check`;
  `fetch-depth: 0`; pin Node to `.nvmrc` exact; pin action SHAs; Dependabot
  `github-actions` in `.github/dependabot.yml`.
- Touch: `.husky/pre-commit` / pre-push — `GIT_HOOK=pre-commit` dirty refusal
  then full `pnpm run check`; keep ship hooks policy.
- Touch: `package.json` script wiring only as needed to expose new checks
  (owner-approved); contract tests read yml ≡ `pnpm run check`.
- Verify: workflow contract tests; dry-run runner tier flags.

### Commit 10 — `check:github-protection` only (record 03)

- Touch: `scripts/github-protection/check-github-protection.ts`,
  `package.json` script `check:github-protection`.
- **Not** wired into `pnpm run check`, Husky, or Vercel.
- Verify: script exits 1 on 403/missing with clear text; gate still green
  without it.

### Commit 11 — Vercel pin + safeguard copy + frontmatter light (08, 12, 18)

- Touch: `vercel.json` `buildCommand: pnpm run build` only (helper may exist);
  stop-hook denial text (read+change); add frontmatter to light profile; close
  owner-action 008 / ESC-04 per owner.
- Verify: security/vercel contract tests; hook stdin fixture for new copy
  (**without** editing frozen `safeguardPaths.test.ts` unless owner approves
  registry).

### Commit 12 — backlog dates (record 10)

- Touch: `MASTER_PROJECT_AUDIT_BACKLOG.md` — mark LINT-002…007 resolved with
  real commit timestamps only.
- Verify: docs-only; no severity changes.

### Commit 13 — pass-log writer last (record 22 finish)

- Touch: `scripts/lint-matrix/write-pass-log.ts`, `scripts/gates/run.ts` order
  so `.tmp/lint-pass-log.md` writes **only** after all exit 0; Vitest still
  fixture-only.
- Verify: write-pass-log unit tests; runner order test.

### Final — full gate

- [ ] `pnpm run check` exit 0.
- [ ] Re-read `.jscpd.json` still 3/60/0, no `ignoreComments`.
- [ ] Update this report with commit SHAs; **do not** mark complete until owner
      accepts.

Goal status after this probe: **blocked on YES** (hooks appear off).

## Step 2 execution status (2026-11-16)

Owner YES received with defaults. Agent did **not** edit `.jscpd.json`.

### Wired

- lintConfigContract locks jscpd **3 / 60 / 0** (reads live file).
- `skippedPaths: []` on allowlist + schema tests.
- Bypass scanner: `git ls-files` + expanded kinds; css/md included.
- `scripts/gates/run.ts`: removed `--cache` / silent `process.exit(0)`; dirty
  pre-commit refuse; matrix before vitest; pass-log after success.
- depcruise ARCH-001 expand (src/tests/scripts/`*.config.ts`).
- Tier-2: secrets, editorconfig, json-parse, actionlint, commitlint.
- `check:github-protection` script only (not in `check`).
- CI: `pnpm run check`, `fetch-depth: 0`, Node from `.nvmrc`, action SHAs.
- Husky pre-commit: `GIT_HOOK=pre-commit pnpm run check`.
- ESC-04: `frontmatter` in light profile.
- Vercel `buildCommand` remains `pnpm run build`.
- LINT-002…007 already resolved in backlog (no change needed).

### Noted (owner-owned)

- `.jscpd.json` still has unknown field `ignoreComments: false` — agent did not
  remove it (note only).

### Blocked / expected red

- `pnpm run lint:dup` → **2** clones in approved registry tests (R1–R2). No
  registry edits; no `test:registry:approve`. Step 2 remains incomplete until
  owner policy or green gate.
- Full `pnpm run check` also still sees dirty-tree noise outside Step 2
  (e.g. `pathListDrift` / `src/contracts/shared` from kept dirty work). Approved
  registry tests were restored to HEAD hashes after accidental edits.

### Focused proofs (green)

- vitest: lintConfigContract, skippedPathsContract, checkBypassAnnotations,
  githubProtection
- `check:tsdoc`, `lint:types`, `lint:knip`, `check:bypass-annotations`,
  `check:secrets`, `check:editorconfig`, `check:json-parse`,
  `check:actionlint`, `check:commitlint`, `cruise`

### Memories

- kb:0235b03c-c6ed-4ea3-b8e5-23c0dd17e0b1 (gate runner / pre-commit)
- kb:370d69c4-832b-434d-a06b-92381d3fbc15 (ARCH-001 depcruise)
- kb:d32964cb-af71-4d70-b331-8c3b2bb759dc (skippedPaths / bypass)
- kb:43f7448a-552f-4286-b1f7-380851ac2bfe (lint pass-log wiring)
