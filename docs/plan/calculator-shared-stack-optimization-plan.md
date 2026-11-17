---
kind: runbook
id: calculator-shared-stack-optimization-plan
title: "Calculator shared stack — optimization plan"
status: deprecated
created: 2026-11-08
updated: 2026-11-15
owner: human
related:
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - calculator-shared-stack-optimization-checklist.md
  - ../standards/eslint-size-limits.md
---

## Calculator shared stack — optimization plan

> **Deprecated — historical record only.** Paths such as `src/hooks/calculator`,
> `src/components/.../calculator`, and `src/site/calculator` predate the
> `src/ui` / `src/logic` layout. Policy lives in
> [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).
> Remaining open product work is tracked in
> [product-backlog.md](./product-backlog.md) — do **not** treat this plan or its
> checklist as an active execution queue.

**Status:** Deprecated — Phases A–C implemented; superseded by
[ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
for policy.  
**Scope:** Shared calculator code used by all flows (`bathroom`, `interior`,
`exterior`, `staircase`)  
**Sources:** Code review (Nov 2025), ESLint-equivalent line stats, architecture
rules in `eslint.config.mjs` and `.cursor/rules/architecture.mdc`

---

## 1. Goals and how they map to your criteria

| Your criterion                                        | What it means in practice                                                                    | How this plan serves it                                                                                       |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Same steps, buttons, offer for every flow             | One wizard UI + one offer model; branch differences live in **data**                         | No new per-branch TS/TSX files when completing the other 3 flows; work in `content/calculator/*.json` + tests |
| No god files, but not living on lint limits           | Headroom ≈ **p95 + ~10** ESLint lines per folder (or **max + 10** when tail is heavy — §2.4) | Folder-scoped `max-lines` / `max-lines-per-function`, not global relaxation                                   |
| Constrain shared folders, raise limits **there** only | Calculator globs get higher caps; rest of site stays strict                                  | ESLint overrides on `**/calculator/**` paths only                                                             |
| Minimum per-file test coverage                        | Large shared modules must stay verifiable                                                    | Coverage gate on calculator hooks, organism, key `site`/`contracts` units (threshold TBD)                     |
| DRY, KISS, SOLID, YAGNI, no compromise                | Remove accidental file splits; keep real domain boundaries                                   | Merge list (~8–10 files); **do not** merge `parseFlow*` / `estimateFlow*`                                     |
| Atomic Design, no barrels                             | One component per file; direct imports                                                       | Merges are selective; no `index.ts`                                                                           |
| 400-file project, maintainable long term              | Fewer meaningless files, clearer ownership                                                   | Hook graph simplification + documented folder limits                                                          |

### Explicit non-goals

- Do not claim “49 saved files” from limit changes alone (measured **0** files
  between old/new molecule/organism bands today).
- Do not add `interior/`, `exterior/`, `staircase/` folders under
  `src/components` or `src/hooks`.
- Do not disable `max-lines`, `complexity`, or `max-depth` globally.

---

## 2. Evidence summary (why limits are set this way)

ESLint line count: `skipBlankLines: true`, `skipComments: true` (same as
production config).  
**p95 index:** `ceil(0.95 × n) − 1` on sorted per-file counts (audited
2026-11-08).

| Folder                                   | Files (n) | p50 | p95 | max (largest file)                     | Files &lt; 35 lines | Suggested cap                                                   |
| ---------------------------------------- | --------- | --- | --- | -------------------------------------- | ------------------- | --------------------------------------------------------------- |
| `src/hooks/calculator/**`                | 30        | 33  | 91  | 96 (`useCalculatorContactChannels.ts`) | 15 (50%)            | **105** (p95 + 10)                                              |
| `src/components/molecules/calculator/**` | 23        | 41  | 92  | 97 (`CalculatorStep.tsx`)              | 11                  | **105** (p95 + 10)                                              |
| `src/components/organisms/calculator/**` | 1         | —   | —   | 117 (`CalculatorWorkspace.tsx`)        | —                   | **130** (max + 10)                                              |
| `src/site/calculator/**`                 | 14        | 53  | 189 | 189 (`buildFlowViewModel.ts`)          | 3                   | **200** (max + 10; p95 = max)                                   |
| `src/contracts/calculator/**`            | 24        | 33  | 196 | 244 (`estimateFlowCollect.ts`)         | 13                  | **255** (max + 10; p95 file `estimateFlowMaterialize.ts` @ 196) |

### Conclusions baked into the plan

1. **File-level molecule limit (100) did not force** today’s split (max molecule
   97 on `CalculatorStep.tsx`, median 41). Raising molecule cap alone **does not
   remove files**.
2. **`max-lines-per-function: 60` on `.ts`** did shape **logic**
   (`site`/`contracts` multi-function files; some hook layering). Shared
   calculator hooks should get a **modest function cap increase** in that glob
   only.
3. **`src/**/\*.tsx`** already uses **`max-lines-per-function: 150`** — any
   proposal of **80 for all TSX** would break cohesive components; see **§2
   conclusion 5** (`SiteHeader.tsx`). **Keep a TSX override ≥ 120** for
   calculator UI.
4. **`contracts` cap cannot be p95 + 10 only:** `estimateFlowCollect.ts` (244
   ESLint lines) exceeds p95; cap must track **folder max + 10** (KISS), not
   split a tested collect module without a domain reason (SRP).
5. **TSX function-limit example (non-calculator):**
   `src/components/organisms/layout/SiteHeader.tsx` — **153 physical** lines
   (`wc -l`), **137 ESLint** file lines (`skipBlankLines` / `skipComments`).
   Illustrates why a blanket **80** `max-lines-per-function` on TSX is unsafe;
   calculator UI keeps **≥ 120** in §3.2 (stats in §2/§3 are **calculator globs
   only**, not marketing organisms).

### 2.4 Cap derivation (folder `max-lines`)

Apply per audited folder (ESLint line count, §2 table):

| Case                                   | Cap                                      | Examples in §2                          |
| -------------------------------------- | ---------------------------------------- | --------------------------------------- |
| Default                                | **p95 + 10** (rounded for round numbers) | `hooks` 105, `molecules/calculator` 105 |
| **max − p95 &gt; 15** or **p95 = max** | **max + 10**                             | `site` 200, `contracts` 255             |
| **n = 1** file in folder               | **max + 10** (p95 undefined)             | `organisms/calculator` 130              |

Do **not** raise global caps to fit one outlier file (YAGNI); widen the **folder
glob** only.

---

## 3. Decision record — ESLint folder overrides

Apply as **additional** `defineConfig` blocks **after** existing architecture
`size()` rules (flat config replaces rule options per match; later blocks must
repeat full rule option objects where needed).

### 3.1 `src/hooks/calculator/**/*.{ts,tsx}`

| Rule                     | Value                        | Rationale                                                            | Your rules                                            |
| ------------------------ | ---------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| `max-lines`              | **105**                      | p95 = 91; max = 96; +10 headroom                                     | Shared wizard; avoid splitting handlers for margin    |
| `max-lines-per-function` | **75**                       | Largest hook bodies ~51–59 today; room for 3 flows without new files | KISS: one hook file can grow slightly; YAGNI: not 150 |
| `complexity`             | **12** (unchanged) or **10** | Optional tighten if files grow                                       | SOLID: complexity catches real branching              |

**Why not 140 here:** hooks median 33; high cap would allow god-hooks without
forcing tests; **105 matches actual distribution**.

### 3.2 `src/components/molecules/calculator/**/*.{ts,tsx}`

| Rule                     | Value                                             | Rationale                                 | Your rules                                              |
| ------------------------ | ------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------- |
| `max-lines`              | **105**                                           | p95 = 92; max = 97 (`CalculatorStep.tsx`) | Same UI pattern for all flows; JSX-heavy steps need air |
| `max-lines-per-function` | _(inherit TSX block)_ **120–130** for `.tsx` only | 9 components &gt; 60 lines; 3 &gt; 80     | Do not apply global 80 to TSX                           |

**Why not merge molecules into one file:** Atomic Design; offer/step/cards are
**reused composition** — DRY via components, not one mega-TSX.

### 3.3 `src/components/organisms/calculator/**/*.{ts,tsx}`

| Rule                     | Value         | Rationale                             | Your rules                                       |
| ------------------------ | ------------- | ------------------------------------- | ------------------------------------------------ |
| `max-lines`              | **130**       | Single file `CalculatorWorkspace` 117 | Orchestration organism; one responsibility       |
| `max-lines-per-function` | **130** (TSX) | Main function ~100 lines              | Align file + function for single-export organism |

### 3.4 `src/site/calculator/**/*.ts`

| Rule                     | Value   | Rationale                                                         | Your rules                                                           |
| ------------------------ | ------- | ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| `max-lines`              | **200** | max = 189 (`buildFlowViewModel.ts`); `parseFlow*.ts` top out ~156 | Logic layer; view-model build + incremental parse — not UI god files |
| `max-lines-per-function` | **70**  | Functions already &lt; 60; small bump for maintenance             | Matches your 60→80 intent for non-UI TS                              |

**Do not merge `parseFlowOption`, `parseFlowValidate`, etc.:** each maps to test
files and clear error paths — **SRP**, not lint artifact.

### 3.5 `src/contracts/calculator/**/*.ts`

| Rule                     | Value   | Rationale                                                                | Your rules                                                         |
| ------------------------ | ------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `max-lines`              | **255** | max = 244 (`estimateFlowCollect.ts`); `estimateFlowMaterialize.ts` @ 196 | Keep collect/materialize split — SRP; cap = max + 10, not p95 + 10 |
| `max-lines-per-function` | **80**  | Allow tested materialize helpers without arbitrary splits                | DRY in **types/data**, not copy-paste across files                 |

### 3.6 Everything else (unchanged)

| Area                        | Keep                                                                  |
| --------------------------- | --------------------------------------------------------------------- |
| Non-calculator `molecules/` | **100** (or conservative **110** if marketing molecules pressure ~92) |
| Non-calculator `organisms/` | **160**                                                               |
| Atoms / templates           | **60** / **80**                                                       |
| Global `src/**` ceiling     | **300**                                                               |

**Mapping:** “restrict certain folders, raise limits there” = calculator globs
only; marketing site stays tight.

---

## 4. Decision record — file merges (reduce YAGNI, keep SOLID)

**Principle:** Merge only **facades, glue, and near-duplicate UI**. Never merge
unrelated parse/estimate domains.

| Action                    | Files involved                                                                                                                            | ESLint lines (audited)       | Reason                                         | Principle                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| **Remove facade**         | `useCalculatorFlow.ts` → export `useCalculatorFlowState` from one entry file OR rename state to `useCalculatorFlow`                       | 7                            | Thin re-export only (`useCalculatorFlowState`) | YAGNI, KISS                                                                            |
| **Inline return builder** | `assembleCalculatorWizardReturn.ts` → `useCalculatorFlowState.ts`                                                                         | 39                           | Pure object spread                             | KISS                                                                                   |
| **Merge effect wrapper**  | `useCalculatorWizardStepEffects.ts` → `useCalculatorFlowStepEffects.ts`                                                                   | 22 + 33                      | Pass-through only (`stepCount` derivation)     | YAGNI                                                                                  |
| **Merge handler glue**    | `calculatorFlowHandlersSelection.ts` + `useCalculatorFlowSelect.ts` → `useCalculatorFlowHandlers.ts` and/or `useCalculatorFlowAnswers.ts` | 41 + 40                      | Composes answers + select; no third domain     | KISS                                                                                   |
| **Inline micro-hooks**    | `useCoercedCalculatorAnswers.ts`, `useCalculatorStepCanGoNext.ts` → `useCalculatorFlowContext.ts`                                         | 59 today; each micro-hook 16 | Single `useMemo` each                          | YAGNI; after inline **~90 ESLint lines** (not a sum of three file caps), under **105** |
| **Replace duplicate UI**  | `ChoiceCard.tsx` + `ToggleCard.tsx` → one `OptionSelectCard.tsx` (or `CalculatorOptionCard`) with `variant: 'choice' \| 'toggle'`         | 26 + 24                      | Same layout; differs by `mode` / handler prop  | DRY                                                                                    |
| **Inline or delete**      | `calculatorFlowRecord.ts` (`omitStringKey` / `omitNumberKey`)                                                                             | 24                           | Only used from `useCalculatorFlowQuantity.ts`  | YAGNI                                                                                  |

### Keep separate (with reasons)

| Keep                                                           | Reason                                                                                    |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `useCalculatorFlowAnswers.ts` + `useCalculatorFlowQuantity.ts` | Real selection/quantity behavior; quantity file 74 ESLint lines (cohesive callback) — SRP |
| `useCalculatorFlowHandlers.ts`                                 | Composes nav + prompt + selection — clear facade **with** logic                           |
| `calculatorStepOptionCards.tsx`                                | Dispatches option kinds — SRP for step rendering                                          |
| `OfferPanel`, `offerLineGroup`, `OfferLine`, `OfferTotal`      | Offer layout composition; tests and CSS hooks                                             |
| `FinalOffer` vs `CalculatorWorkspaceFinal`                     | Presentation vs client channels — UI vs wiring                                            |
| All `site/calculator/parseFlow*.ts`                            | Validated incremental parse; `flowContent.test.ts`                                        |
| All `contracts/calculator/estimateFlow*.ts`                    | Pure estimate pipeline; heavy unit tests                                                  |

**Expected outcome:** **~8–10 fewer files** under `hooks/calculator` and **1
fewer** molecule (net **~9–11**), not ~49.

**Architecture compliance:** No barrels; imports updated one-by-one; UI still
does not import `site/`.

---

## 5. Decision record — completing the other 3 flows

| Work item                            | Location                                                                        | New TS files?                                         | Reason                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Copy, steps, options, pricing labels | `content/calculator/{interior,exterior,staircase}.json` (files already present) | **No**                                                | DATA layer; all flows share UI — work is **validation + tests**, not new JSON shells |
| Enable branches in picker            | `content/calculator-page.json`                                                  | **No**                                                | Data                                                                                 |
| Branch-specific estimate rules       | `src/contracts/calculator/`                                                     | **Only if** rule is new (e.g. exterior format)        | SOLID: pure functions + tests                                                        |
| Parser changes                       | `src/site/calculator/`                                                          | **Only if** JSON shape is new                         | Rare if schemas match bathroom                                                       |
| UI                                   | `components/**/calculator`                                                      | **Only if** new option **kind** (not just more steps) | YAGNI                                                                                |

**Acceptance for “flow done”:** parse test + estimate regression for that JSON
(mirror `bathroomRegression.test.ts` pattern).

---

## 6. Per-file test coverage gate (proposal)

**Your intent:** raising limits on shared code must be paired with **minimum
coverage per file**.

| Phase | Scope                                    | Suggested threshold                              | Notes                                                               |
| ----- | ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------- |
| 1     | `src/hooks/calculator/**/*.ts`           | **e.g. 70% lines** (tune in CI)                  | Hooks are hardest to refactor safely                                |
| 2     | `src/components/organisms/calculator/**` | **e.g. 60%**                                     | Mostly wiring; consider excusing pure JSX if untestable without E2E |
| 3     | `src/contracts/calculator/**`            | Already strong; **80%** or enforce no regression | Primary business rules                                              |
| 4     | `src/site/calculator/**`                 | **70%** on parse modules                         | Complement `flowContent.test.ts`                                    |

**Exclusions (document in config):** types-only files
(`flow/state/calculatorFlowTypes.ts`, `calculatorWorkspaceBodyTypes.ts`);
**not** `viewModels.ts` (runtime view-model shapes used across UI/hooks).

**Tooling:** Vitest coverage (`v8`); add script e.g. `test:coverage:calculator`
before wiring into `check:light` (your call on gate strictness).

**Mapping:** Optimization without tests on shared wizard = violates your
“minimum % per file” requirement.

---

## 7. Implementation phases

### Phase A — Policy (config only)

1. Add ESLint blocks from §3 (calculator globs).
2. Leave non-calculator limits unchanged.
3. Update `src/hooks/calculator/README.md` — remove implication that **file**
   limits require one-file-per-concern; clarify **function** limits + **domain**
   boundaries.
4. Run `pnpm run check:light` — expect **zero** new violations if caps match §2.

**Verification:** `pnpm run check:light` — no new `max-lines` /
`max-lines-per-function` violations on calculator globs from §3.

### Phase B — Hook consolidation

Order matters (leaf → root):

1. Inline `useCoercedCalculatorAnswers` + `useCalculatorStepCanGoNext` into
   `useCalculatorFlowContext.ts`.
2. Merge `useCalculatorWizardStepEffects` into
   `useCalculatorFlowStepEffects.ts`; update call site in
   `useCalculatorFlowState.ts`.
3. Merge `useCalculatorFlowSelect` + `calculatorFlowHandlersSelection` into
   handlers/answers.
4. Inline `assembleCalculatorWizardReturn` into `useCalculatorFlowState.ts`.
5. Collapse `useCalculatorFlow.ts` into single public `useCalculatorFlow` export
   (delete duplicate file).
6. Remove `calculatorFlowRecord.ts` usages / inline.

**Verification:**
`pnpm exec vitest run tests/site/calculator tests/contracts/calculator`
(preserves wizard/estimate behavior after hook graph change).

### Phase C — UI DRY

1. Replace `ChoiceCard` + `ToggleCard` with single variant component.
2. Update `calculatorStepOptionCards.tsx` imports only.

**Verification:** `pnpm exec vitest run tests/components/calculator` (or
existing component tests touching option cards); bathroom flow unchanged in
`tests/site/calculator/bathroomRegression.test.ts`.

### Phase D — Three flows (data-first)

1. For each branch: validate JSON → extend/fix `contracts` only if estimate
   differs.
2. Add/adjust tests: `tests/site/calculator/*`, `tests/contracts/calculator/*`.
3. No new molecules unless new option kind.

**Verification:**
`pnpm exec vitest run tests/site/calculator/flowContent.test.ts` + per-branch
regression/snapshot tests under `tests/site/calculator` and
`tests/contracts/calculator` for `interior`, `exterior`, `staircase` (mirror
`bathroomRegression.test.ts`).

### Phase E — Coverage gate

1. Add coverage config scoped to calculator paths.
2. Set failing threshold to current baseline, then raise to target from §6.
3. Optional: husky only on calculator paths in pre-push (lighter than full
   repo).

**Verification:** `pnpm run test:coverage:calculator` (when added) fails only
when calculator-scoped per-file % drops below §6 thresholds.

---

## 8. Risks and mitigations

| Risk                                        | Mitigation                                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------------- |
| Merged hooks increase cyclomatic complexity | Keep `complexity` rule; split again only when **complexity** fails, not line count |
| Higher limits hide growing god files        | Caps per §2.4 (p95 + 10 or max + 10) + per-file coverage                           |
| `ChoiceCard`/`ToggleCard` merge breaks a11y | Keep `mode` on `OptionButton`; snapshot or a11y test on one step                   |
| Coverage flakes on presentational TSX       | Exclude or lower threshold for pure layout files; test logic in hooks/contracts    |

---

## 9. Suggested ESLint diff (reference — Phase A)

```diff
--- a/eslint.config.mjs
+++ b/eslint.config.mjs
@@ architectureRules tail or new blocks before prettier
+
+  // Shared calculator stack (all branches) — file max-lines per §2 table / §2.4
+  size(["src/hooks/calculator/**/*.{ts,tsx}"], 105),
+  size(["src/components/molecules/calculator/**/*.{ts,tsx}"], 105),
+  size(["src/components/organisms/calculator/**/*.{ts,tsx}"], 130),
+  size(["src/site/calculator/**/*.ts"], 200),
+  size(["src/contracts/calculator/**/*.ts"], 255),
+
+  {
+    files: ["src/hooks/calculator/**/*.ts"],
+    rules: {
+      "max-lines-per-function": [
+        "error",
+        { max: 75, skipBlankLines: true, skipComments: true },
+      ],
+    },
+  },
+  {
+    files: ["src/site/calculator/**/*.ts"],
+    rules: {
+      "max-lines-per-function": [
+        "error",
+        { max: 70, skipBlankLines: true, skipComments: true },
+      ],
+    },
+  },
+  {
+    files: ["src/contracts/calculator/**/*.ts"],
+    rules: {
+      "max-lines-per-function": [
+        "error",
+        { max: 80, skipBlankLines: true, skipComments: true },
+      ],
+    },
+  },
+  {
+    files: ["src/components/molecules/calculator/**/*.tsx", "src/components/organisms/calculator/**/*.tsx"],
+    rules: {
+      "max-lines-per-function": [
+        "error",
+        { max: 130, skipBlankLines: true, skipComments: true },
+      ],
+    },
+  },
```

**Note:** Existing `size()` for generic `molecules`/`organisms` still applies to
non-calculator paths under those trees. Calculator paths need **more specific
globs listed after** generic ones so they win in flat config (verify order when
implementing).

---

## 10. Checklist before marking “done”

- [ ] ESLint calculator overrides merged; `pnpm run check`
- [ ] Hook/file merges from §4 complete; knip/depcruise clean
- [ ] `ChoiceCard`/`ToggleCard` consolidated
- [ ] `interior`, `exterior`, `staircase` JSON validated + tests
- [ ] Coverage gate on calculator paths meets agreed %
- [ ] README updated (hooks calculator + optional ARCHITECTURE note on folder
      limits)

---

## 11. References in repo

- `eslint.config.mjs` — current `size()` and `max-lines-per-function` (60 / 150
  TSX)
- `src/hooks/calculator/README.md` — stated rationale for many hook files
- `.cursor/rules/architecture.mdc` — layers, no barrels, import direction
- `AGENTS.md` — pnpm, `pnpm run check`, no barrels
- Prior analysis: molecules p95 92 / organisms calculator max 117; **0**
  molecules in 101–140 band (ESLint lines)

---

## 12. Documentation, ADR, and follow-up artifacts

**When:** After **Phase A** is accepted in principle (even before all merges),
or immediately after **Phase A + B** land on `main` — whichever the owner
prefers. Do not leave ESLint glob overrides or coverage gates without a durable
record.

**Why document (mapping to your criteria):**

| Need                                                                            | Artifact                                        | Your rule / criterion                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------- |
| Folder caps are a **policy** hard to reverse informally                         | ADR                                             | `docs/standards/decisions.md`: expensive-to-change choices |
| Agents and humans need one **source of truth** for “one stack, four JSON flows” | Architecture + calculator README                | Atomic Design, shared flows                                |
| Lint numbers must match **enforced** config                                     | Standard or ADR appendix table                  | §2.4 cap rule + calculator table; low ceiling elsewhere    |
| Coverage gate is a **new CI contract**                                          | Runbook or testing standard (+ optional schema) | Minimum % per file                                         |

### 12.1 ADR (required)

**File:**
`docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md`  
(First ADR in repo per `docs/standards/decisions.md`; adjust `NNNN` if another
ADR lands first.)

**Template / schema:** `docs/templates/decision.md` +
`docs/schemas/decision.schema.yaml`  
**Validate:** `pnpm run check:frontmatter` (when ADR schema is wired per
`docs/README.md`).

**ADR must capture:**

1. **Context** — Four calculator branches share one UI/hook stack; line-limit
   audit (Nov 2025); goal: no god files, no living on limits, no per-branch TS
   duplication; rejection of “+49 files” from limit relax alone.
2. **Decision** — (a) Data-first branch extension in
   `content/calculator/*.json`; (b) folder-scoped ESLint caps from §3
   (derivation §2.4); (c) selective hook/UI consolidation from §4; (d) per-file
   coverage thresholds from §6; (e) TSX function limits stay above 80 for
   calculator UI.
3. **Consequences** — `eslint.config.mjs` glob order matters; non-calculator
   molecules/organisms stay at 100/160; this plan file is superseded by ADR-0001
   plus `calculator-shared-stack-optimization-checklist.md` for execution
   status.

**Optional:** Link ADR from `eslint.config.mjs` file header or a one-line `@see`
in a small `docs/standards/eslint-size-limits.md` (see §12.3).

### 12.2 Living docs to update (required)

| Document                                     | Action                                                                                                                | Reason                                  |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `src/hooks/calculator/README.md`             | Rewrite “Why many files?” — distinguish **domain split** vs **removed facades**; point to ADR; table of folder limits | Single entry point for calculator hooks |
| `ARCHITECTURE.md`                            | Short subsection: calculator = **one** client wizard, branch data in `content/`; pointer to ADR for size limits       | Repo-level architecture reference       |
| `.cursor/rules/architecture.mdc`             | Optional one paragraph or link to ADR if agents must know calculator globs                                            | Keeps agent rules aligned               |
| `docs/plan/archive/calculator-completion.md` | (Archived) Structural policy aligned with ADR; no new TS per branch unless new option kind / estimate rule            | Completion plan archived                |

**No new schema** for these — Markdown + existing frontmatter only.

### 12.3 New or extended standard (recommended)

**File:** `docs/standards/eslint-size-limits.md` (new `kind: standard`)

**Contents:**

- Global defaults (atoms/molecules/organisms/templates, `src/**` 300).
- **Calculator override table** (copy §3 numbers and globs).
- Rule: caps from **ESLint line count** (skip blank/comments); **default
  `p95 + ~10`**; when **`max − p95 &gt; 15`**, or **`p95 = max`**, or
  **`n = 1`**, use **`max + 10`** (same as §2.4). Re-audit when folder file
  count or p95 shifts by &gt;15%.
- Explicit: do **not** raise global caps to “fit one file.”

**Schema:** Use existing `document.schema.yaml` base frontmatter (not
`decision.schema.yaml` — this is living standard, not ADR).

**Mapping:** Cheaper to change than ADR for numeric tweaks; ADR remains the
**policy** (“we use folder-scoped limits for shared calculator”); standard holds
the **numbers**.

### 12.4 Testing / coverage documentation (required if Phase E ships)

| Document                                                             | Action                                                                                        |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `docs/standards/testing.md` or new `docs/standards/test-coverage.md` | Define calculator path globs, minimum % per file, exclusions (types-only files listed in §6). |
| `package.json` script comment or `docs/runbooks/ci.md`               | How to run `test:coverage:calculator` and what fails the gate.                                |

**Schema:** Only if you add a machine-readable coverage config manifest — e.g.
`docs/schemas/coverage-gate.schema.yaml` — **optional YAGNI** until a second
feature needs the same gate. Until then, Vitest config + Markdown is enough.

### 12.5 What does **not** need a new document

| Item                      | Keep where                                                                     |
| ------------------------- | ------------------------------------------------------------------------------ |
| Merge checklist (§4, §10) | ADR consequences + GitHub PR description; retire `.tmp/` plan when ADR merges  |
| ESLint diff (§9)          | Implemented in `eslint.config.mjs`; duplicate table in `eslint-size-limits.md` |
| Flow JSON shape           | Existing content docs / `flowContent.test.ts`; no ADR unless schema breaking   |

### 12.6 Documentation phase checklist

- [ ] `ADR-0001-…md` created from template; `pnpm run check:frontmatter` passes
      (when applicable).
- [ ] `src/hooks/calculator/README.md` updated; links to ADR.
- [x] `ARCHITECTURE.md` + archived calculator completion plan cross-linked.
- [ ] `docs/standards/eslint-size-limits.md` added (recommended) or ADR embeds
      full table.
- [ ] Coverage policy documented before enabling CI fail (Phase E).
- [x] Plan and checklist live under `docs/plan/`; ADR **active** (2026-11-09).

### 12.7 Suggested ADR frontmatter (draft)

```yaml
---
kind: decision
id: ADR-0001
title: "Calculator shared stack and folder-scoped size limits"
status: accepted
created: 2026-11-08
updated: 2026-11-08
owner: human
applies_to:
  - eslint.config.mjs
  - src/hooks/calculator/**
  - src/components/**/calculator/**
  - src/site/calculator/**
  - src/contracts/calculator/**
related:
  - ../standards/decisions.md
  - ../standards/eslint-size-limits.md
  - archive/calculator-completion.md
  - ../../src/hooks/calculator/README.md
  - ../../ARCHITECTURE.md
---
```
