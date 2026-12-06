---
kind: standard
id: calculator-state
title: "Calculator v2 — working state and agreed spec"
status: active
created: 2026-12-06
updated: 2026-12-06
owner: human
related:
  - system-design.md
  - calculator-target-ui-rebuild.md
  - calculator-ui-inventory.md
  - calculator-contact-channels.md
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - ../../GLOSSARY.md
  - ../../GLOSSARY-MAP.md
---

## Calculator v2 — working state and agreed spec

Single source of truth for the calculator rewrite. **Read this before
touching any calculator code.** If a decision is not written here, it is not
agreed. If code and this file disagree, this file wins.

- Owner: human. Agents: every agent and subagent working in this worktree.
- Design doc (tracked): `docs/reference/system-design.md` — must be updated
  to match this file before code lands.
- Planning siblings: `calculator-ui-inventory.md`,
  `calculator-target-ui-rebuild.md`, `calculator-contact-channels.md`.
- Updated: 2026-12-06.

## 0. How agents and subagents must use this file

**Applies to every agent and subagent, without exception.**

1. Read §1–§5 fully. They are the contract.
2. Use §6 as the audit map of the current spaghetti: every old file gets a
   new home, a merge target, or a delete verdict.
3. Follow §7 for order. Do not jump phases.
4. §8 lists open decisions. **Do not implement an open decision.** Ask the
   owner.
5. Never weaken gates or edit safeguard files (see §1).

Deliverable of an audit subagent is a table, not code: old path → new home →
keep/merge/delete → why → tests to port. Code changes start only after the
mapping is reviewed.

## 1. Non-negotiable rules

- Layer direction: Data (`content/`) → Logic (`src/logic`) → page → template
  → organism → molecule → atom. UI imports `src/contracts` only. No
  organism→organism imports; templates compose organisms.
- **No per-branch code.** Branches differ only by JSON. One shared UI ×4.
  The legacy calculator is ~97 files of the ×4 mistake (40 hooks, 37
  contracts, 20 components) — do not reproduce it.
- One implementation per concern. No copy/paste, no unused imports, no dead
  exports. If two files do the same thing, one wins and the other is deleted.
- File size does NOT block work. **`OVERCAP.md` is a real, valid document
  from day one** (repo root): every file over the linter cap gets an entry
  there with one sentence why it exceeds. Only **how a green gate is
  achieved** for an over-cap file is deferred — the owner decides that.
- Never use `--no-verify`, never add suppression comments, never edit
  `scripts/bypass-allowlist.json`, never change gate thresholds. Owner-only
  files: `.cursorrules`, safeguard configs.
- Repo docs are English, 80-col prose, frontmatter `kind:` present; UI copy
  is Bulgarian and lives in JSON.
- Test assertion floor: `pnpm run check:test-assertion-floor` fails when
  `it(`/`expect(` counts drop for any `tests/**/*.test.ts`.

## 2. Product shape (agreed)

Canonical detail: [system-design.md](system-design.md)#2-product-shape-agreed
(Phase 0 sync; **this file wins** on conflict).

## 6. Current code map and audit guide

Counts today: 40 hook files, 37 contract files, 20 calculator components,
18 logic files, 1 app route (`src/app/calculator/page.tsx`), 4 branch JSON +
1 hub JSON + catalog.

### 6.1 Where the spaghetti lives

- `src/app/calculator/page.tsx` — one page doing hub + branch + final.
- `src/ui/components/templates/calculator/CalculatorPageTemplate.tsx`
- `src/ui/components/organisms/calculator/` — `CalculatorSessionProvider`,
  `CalculatorStep`, `CalculatorOffer`.
- `src/ui/components/molecules/calculator/` — `CalculatorCategoryPicker`,
  `CalculatorStepCard`, `CalculatorOptionCard`, `OptionGroup`,
  `QuantityCard`, `PromptDialog`, `OfferBar`, `CalculatorFinalActions`,
  `offerSummaryBody`, `offerSummaryShell`, `offerPanelPartitions`,
  `offerLineVisibility`, `calculatorOptionNudge`, `calculatorOptionWrapClass`,
  `calculatorStepCardProgress`, `calculatorStepCardTypes`.
- `src/ui/hooks/calculator/` — 40 files under `flow/answers`,
  `flow/derived`, `flow/effects`, `flow/handlers`, `flow/navigation`,
  `flow/state`, `workspace`, `session`, `inquiry`, `channels`, plus
  `useCalculatorFlow.ts`.
- `src/contracts/calculator/` — 37 files; the estimate math is
  `estimateFlow*.ts`, `applyLaborRateFactor.ts`, `stepLaborRateFactor.ts`,
  `formatMinorEur.ts`, `calculatorHandoff.ts`, `viewModels.ts`.
- `src/logic/calculator/` — loaders/parsers + `recomputeEstimate.ts`
  (server, to be removed with the deep-link switch). Parsers/loaders are
  Data-layer and generally survive.

### 6.2 Old → new mapping (first pass; audit confirms)

| Old                                                                         | New home                                                                                                                                         |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CalculatorCategoryPicker`                                                  | `BranchPicker` + `BranchPick`                                                                                                                    |
| `CalculatorStepCard`, `OptionGroup`, `CalculatorOptionCard`, `QuantityCard` | `QuestionBoard` + `ChoiceCard` / `QuantityCard`                                                                                                  |
| `CalculatorOffer`, `offerSummary*`, `mapEstimateViewModel`                  | `SummaryBoard` + `SummaryRow`                                                                                                                    |
| `OfferBar`, `useOfferBarPanelInView`                                        | `SummaryBar` + `useSummaryBoard` visibility                                                                                                      |
| `PromptDialog`                                                              | `DecisionDialog`                                                                                                                                 |
| `CalculatorFinalActions`                                                    | `SummaryBoard` final CTAs                                                                                                                        |
| `CalculatorPageTemplate`                                                    | `PickerTemplate` + `BranchTemplate`                                                                                                              |
| `CalculatorSessionProvider`, `useCalculatorFlow`, `flow/*`                  | `useQuestionBoard` + helper areas                                                                                                                |
| `inquiry/calculatorInquiryNavigation`, `channels/*`, `calculatorHandoff`    | transfer helper (one `localStorage` key write/read); the URL-param schema is retired                                                             |
| `estimateFlow*` contracts                                                   | summary/flow helpers (consolidate)                                                                                                               |
| `logic/calculator/parse*`, `load*`                                          | keep as Data layer                                                                                                                               |
| `recomputeEstimate`                                                         | legacy (deep links are used). Kept only as a note toward "email" — for when the email delivery is decided; cleaned in the separate contacts pass |

### 6.3 Known duplication suspects (must be collapsed)

- **Advance:** `useCalculatorAdvanceAttempt`, `calculatorAutoAdvanceSchedule`,
  `calculatorFlowNudgeAdvance`, `calculatorFlowPromptAdvance`,
  `calculatorFlowStepAdvance`, `useCalculatorFlowAdvance`,
  `useCalculatorFlowNudge`, `useCalculatorFlowPrompt` → one advance helper +
  one dialog state.
- **Summary:** `buildFlowViewModel`, `mapEstimateViewModel`,
  `offerSummaryBody`, `offerSummaryShell`, `offerPanelPartitions`,
  `offerLineVisibility`, `resolveCalculatorOutputEstimate` → one summary
  view model + one SummaryBoard.
- **Answers/quantities:** `cleanEmptyQuantities`,
  `calculatorFlowClearQuantityFields`, `quantityBlur`,
  `calculatorFlowQuantityGroupModes`, `calculatorFlowExclusiveQuantity` →
  one answers helper.
- **Routing/visibility:** `estimateFlowRouting`, `flowStepVisibility`,
  `resolveStepNudgeGroups`, `calculatorResolveStepScreen`,
  `resolveCalculatorWorkspaceStepProgress` → one flow helper.
- **Price formatting:** `formatMinorEur`, `formatPricedLineLabel`,
  `buildQuantityNote`, `formatCatalogLaborPrice`,
  `calculatorChannelSummary` → one formatting helper (+ catalog labels).
- **Session:** `buildCalculatorSessions`, `calculatorSessionContext`,
  `CalculatorSessionProvider` → one session state owned by the two hooks.
- **Channels:** `useCalculatorContactChannels`, `contactChannelUrls`,
  `calculatorChannelSummary` → hand-off helper.
- **Catalog snapshot vs list-of-prices:** `buildCalculatorCatalog` is a
  runtime index (`itemsByCode`) over the SAME parsed
  `content/site/list-of-prices.json`; `<price-list>` and the calculator both
  use `loadPricingCatalog()`. It is not a data copy. The real duplication to
  remove is the copy name: the branch option `titleBg` duplicates the catalog
  row `titleBg`. Decided: for options with a `catalogCode` the catalog title
  is the only name (see §4.1); the option name is removed, not kept in sync.

### 6.4 What the audit must find

- Per-branch conditionals (`if (branch === ...)`) in UI or contracts
  (target: zero after the rewrite; branch names live only in Data).
- Price math outside helpers; components formatting amounts themselves;
  multiple rounding/formatting implementations.
- Copy hardcoded in components instead of branch JSON / page JSON.
- Organism→organism imports; UI importing `src/logic`; hooks importing
  components.
- Duplicate state (same answer stored twice), unused exports, dead files.
- Tests that assert the old structure instead of behavior.
- Every place where the same behavior has a second implementation.

### 6.5 Title drift audit (2026-12-05)

Compared every branch option that has a `catalogCode` against its catalog row
(card title vs offer title). Priced rows (43): **6 exact, 21 contains, 4
similar, 12 different**. No-amount rows (9): 5 exact, 4 contains.

- The offer line uses the **catalog** `titleBg`; the question card uses the
  **option** `titleBg`. So the visitor can see two names for one thing.
- `CONTAINS` is mostly short card label vs full catalog name („Малка“ vs
  „Малка баня (разгърната площ до 15 m²)“) — acceptable if intentional.
- `SIMILAR`: R01/R02 say „Демонтаж на стенни/подови плочки“ on the card but
  „…стари…“ in the offer — a real semantic difference (old vs new tiles).
- `DIFF` examples: P11 „ГК лист / преградна стена“ vs „Монтаж на
  влагоустойчива плоскост върху готова конструкция“; P05 „Мазилка /
  Шпакловка“ vs „Изправяне на стени с циментова мазилка“; staircase
  D17–D20 „Плосък, готов“ vs „Стълбищен равен цокъл, готов нарязан“;
  P12/P13, F02, R02, F07.
- 30 priced catalog rows are not referenced by any calculator option — they
  are price-list-only rows, not dead data.
- **Decided:** one name, from the catalog. For every option with a
  `catalogCode` the card, the offer line and `<price-list>` render the same
  catalog `titleBg`; the branch option does not define a second name. If a
  shorter label is wanted, the catalog title itself is shortened (one edit,
  all surfaces). Gate: a priced option must have a `catalogCode`; an option
  with a code must not carry its own `titleBg`; the referenced row must
  exist.

### 6.6 Audit output format

One row per old file:

`old path | new home (atom/molecule/organism/template/hook/helper/loader/parser/
delete) | keep/merge/delete | reason | tests to port`

Plus: a list of behaviors with no new home, a list of data fields currently
unused, and a list of per-branch conditionals to remove. No code edits in the
audit phase.

## 7. Rebuild order

0. Docs lock: this file → `system-design.md`; GLOSSARY/GLOSSARY-MAP entries
   (BranchPick, BranchButton, BranchIcon, SummaryBoard); fix stale
   `.cursor/...` paths in `.cursor/skills/frontend/SKILL.md`.
1. Atoms (TDD red→green): reuse the site `Button` (primary = CTA/Continue,
   secondary = Back; verified match); build `BranchButton`, `BranchIcon`,
   `SelectionBox`, `StatusBadge`, `QuantityInput`, `ProgressStrip`,
   `StepIndex`, `StepTitle`, `GroupTitle`. Run
   `.cursor/skills/frontend/scripts/find-existing.sh` first. Over-cap files go
   to `OVERCAP.md`.
2. Molecules: `BranchPick`, `ProgressBar`, `ChoiceCard`, `QuantityCard`,
   `SummaryRow`, `DecisionDialog`, `SummaryBar`.
3. Organisms + hooks: `BranchPicker`, `QuestionBoard`, `SummaryBoard`,
   PageHero; `useQuestionBoard`, `useSummaryBoard`; the six helper areas.
   The channel block (WhatsApp / Viber / phone, missing-app message, desktop
   phone bubble) lands here, inside `SummaryBoard`'s final actions.
4. Templates + hub + bathroom: PickerTemplate, BranchTemplate; real child
   route; bathroom JSON through the new stack; redirects from
   `?category=`.
5. Remaining branches one at a time: interior, exterior, staircase (no
   rename).
6. Mobile extras; then delete the legacy calculator wholesale; re-run gates.

Routing changes that land with the hub:

| Old URL                                          | New behavior                               |
| ------------------------------------------------ | ------------------------------------------ |
| `/calculator?category=bathroom`                  | 301 → `/calculator/bathroom` when stable   |
| `/calculator/interior` etc.                      | real child pages (today redirects away)    |
| `/calculator/bathroom` (today a redirect source) | real page; remove the next.config redirect |

## 8. Decisions

### 8.1 Closed (owner answers, 2026-12-05)

1. Hub JSON filename stays `calculator-page.json` and holds only hub page
   copy: hero eyebrow/title/lead, picker label, duration, categories. All
   other labels move to the page/board they belong to.
2. `OVERCAP.md` lives in the repo root and is a **valid document, filled at
   every over-cap** — not a deferred idea. Only the green-gate method for an
   over-cap file is deferred.
3. „Назад“ on step 1 returns to `<calculator>` and resets the branch to 0.
4. SummaryBar is visible **only** when the SummaryBoard is not; never both.
5. DecisionDialog lives in `useQuestionBoard`, with the rest of the answers.
6. The contacts form is independent; The Hook is the only bridge between
   `<contacts>` and the calculator.
7. The bathroom `tilesAndGrout` step is **removed from the new plan**
   (both groups); it is not removed from code now.
8. `from_price` rows stay „от X €“ in both `<price-list>` and the
   calculator (11 rows today).
9. Progress persists in `localStorage`, TTL **7 days**.
10. Nav „Калкулатор“ always goes to the hub and **starts the branch from 0**
    (a deliberate click, not an accidental one).
11. The final screen is conceptually a hidden step N+1: going back erases
    nothing because no answers were made there.
12. **No shared UI copy file.** Each page JSON carries all text shown on
    that page, including button labels; a branch JSON is self-contained.
13. **Contacts gets one minimal optional change:** it reads the stored
    summary from `localStorage` when present; without it, it is the plain
    contacts page. No calculator math; the `handoff` copy in
    `contacts.json` stays.
14. Delivery: **no clipboard copy**; if the app is missing, show a message;
    phone on mobile opens the dialer ready to call; phone on desktop shows
    the number in a bubble.
15. The attached summary persists in `localStorage` until deleted, the
    calculator nav link is clicked, or the 7-day TTL expires.
16. Exterior stone path keeps **5 visible steps**; tiles/raised keep 4. One
    JSON holds all 11 definitions; the visible path drives the UI.

17. **Exactly two hook areas** — `useQuestionBoard` and `useSummaryBoard`
    each expose one public hook file; other modules stay private under that
    area (200-line cap per file).

### 8.2 Still open

| #   | Decision                                                              | Status                         |
| --- | --------------------------------------------------------------------- | ------------------------------ |
| 1   | "Exactly 2 hooks" — two hook _areas_ (public hook + private modules)  | **Closed** (owner, 2026-12-06) |
| 2   | Green gate for an over-cap file (OVERCAP.md filled at every over-cap) | Deferred                       |

## 9. Environment notes

- This folder is a git **worktree** of `/home/agents/Projects/Stefanov Pro
Tiles` (`.git` is a pointer file). History/branches/stash are shared;
  working trees are independent. Owner commits locally → session
  fast-forwards here.
- Two gate tests (`checkCommitlint`, `testAssertionFloor`) fail in ANY
  worktree because `.git` is a file — environmental, not code.
- GitHub MCP is connected to OpenCode (47 tools).
- OpenCode subagents: available (explore/general), can run on the owner's
  models (nvidia/_, alibaba/_, google/*).
- **Cursor Agent CLI is available and authenticated**: binary
  `/home/agents/.local/bin/cursor-agent` (owner account). Non-interactive
  read-only audit:
  `cursor-agent -p --mode ask --trust --workspace <path> --model composer-2.5
"<prompt>"`. Use `--force` for writes, `--list-models` to list (composer-2.5,
  composer-2.5-fast, GPT-5.x, Claude, Grok). Caveat: `-w/--worktree` creates
  a worktree from HEAD and will NOT see `.agent/` (untracked/gitignored); use
  `--workspace` pointing at this worktree instead.
- GUI `ag` runs an app as the `agents` user via `sudo -u agents`; `agd`
  detaches it to `/dev/null`. From this session `sudo -n` fails (password),
  so `agd cursor ...` silently does nothing. Owner runs it.

## 10. Changelog

- 2026-12-04 — file created; v3 understanding (hub terminal, branch
  independent, no summary JSON, useSummaryBoard role).
- 2026-12-05 — SummaryBar top; final screen owned by SummaryBoard; hand-off
  only on The Hook; pricing model agreed (`catalog × multiplier`); pattern =
  separate line; stairs = min 1 m + per-step price + count; contacts =
  read-only SummaryBoard; current-code audit map added.
- 2026-12-05 — premium mechanism removed (T04/T05 become full-price rows);
  stairs shape = separate explicit percent line; delivery = deep links, no
  POST/webhook.
- 2026-12-05 — product statement added (price-list = exact official prices;
  calculator = non-guaranteed estimate); one name source decided: catalog
  `titleBg` for every coded option, no second card name.
- 2026-12-05 — completeness pass: copy sources (hub/branch/final/contacts),
  `calculatorTotal` + inquiry-append cleanup, SummaryBar label fix,
  `from_price` price-list question, Cursor Agent CLI usage recorded.
- 2026-12-05 — owner answers §8: OVERCAP.md in repo root; Back on step 1 =
  hub; SummaryBar only when the board is hidden; DecisionDialog in
  `useQuestionBoard`; contacts form independent (The Hook is the only
  bridge); `from_price` stays „от“ in both places. Added progress
  persistence, step-back erase rule, and nav-to-hub reset.
- 2026-12-05 — correction: hub JSON keeps hero + picker + categories and
  drops the rest; `localStorage` with a 7-day TTL; nav click resets to 0;
  POST kept in code but unused by the calculator; the whole
  `tilesAndGrout` step is removed from the plan; final = hidden step N+1;
  deep-link mechanics written down. Noted exterior has 11 steps.
- 2026-12-05 — no shared UI copy file: each branch JSON carries all text on
  its page, including button labels; hub and contacts keep their own copy.
- 2026-12-05 — contacts is out of scope: page/form/JSON/hooks untouched;
  `contacts.json` keeps its `handoff` copy; The Hook only transfers the
  summary data onto the existing slot. Its `recomputeEstimate` path stays
  until a separate contacts pass. (Superseded below: contacts gets one
  minimal optional `localStorage` read.)
- 2026-12-05 — button vocabulary: `Button` is the existing site pill
  (primary = CTA/Continue, secondary = Back); `DecisionDialog` uses the same
  `Button` (primary/secondary) with no size variant. The free-visit link is
  home-only and is removed from the calculator.
- 2026-12-05 — §0 now applies to every agent and subagent, not only audit
  subagents.
- 2026-12-05 — persistence TTL fixed at 7 days.
- 2026-12-05 — delivery fallbacks: no clipboard copy; missing app shows a
  message; phone mobile = dialer ready, desktop = number bubble; attached
  summary persists in `localStorage` until delete/nav/7 days. Exterior
  clarified: 11 definitions, 4 visible for tiles/raised, 5 for stone.
- 2026-12-05 — transfer decided: The Hook writes the computed summary to
  `localStorage`; contacts reads it only when present and otherwise stays a
  plain page. Minimal, isolated, no calculator math; the legacy URL/recompute
  path becomes legacy.
- 2026-12-06 — exterior stone keeps 5 visible steps; tiles/raised keep 4.
- 2026-12-06 — (reverted) a same-day “reuse-first” inventory correction
  dropped `BranchButton`, `BranchPick`, `StatusBadge`, `QuantityInput`,
  `SelectionBox`, `ProgressStrip`, `StepIndex`, `SummaryRow`, `SummaryBar` as
  duplicates. It contradicted the owner's explicit component decisions and is
  reverted; §2/§3/§6/§7 are realigned to the owner-fixed vocabulary.
- 2026-12-06 — full message-by-message chat re-read; the file is realigned to
  the owner's words. Open: two hook areas vs two hook files (owner question).
- 2026-12-06 — grep audit: `recomputeEstimate` corrected from "delete" to
  "legacy, stays until the separate contacts pass"; OVERCAP.md clarified as
  a valid document filled at every over-cap (only the green-gate method is
  deferred).
- 2026-12-06 — `staircase` keeps its name (id, file, slug) — no `stairs`
  rename. Transfer spelled out: one `localStorage` key with the final
  SummaryBoard's rendered output (branch, lines, total, header copy);
  contacts renders it only when present/unexpired/valid; cleared by nav
  click, restart, delete, or expiry. `CalculatorHandoff` (URL-param schema)
  is not the new transfer interface.
- 2026-12-06 — SummaryBoard overflow behavior recorded (today's product
  shape): desktop step = sticky column with internal scroll; final desktop =
  page scroll, static groups; final mobile = collapsed accordions; step
  mobile = truncated lines + SummaryBar total; contacts embed = collapsed
  details.
