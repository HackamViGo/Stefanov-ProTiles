---
kind: standard
id: spec
title: "Calculator v2 specification"
status: active
created: 2026-12-07
updated: 2026-12-08
owner: human
---

## Calculator v2 specification

This file is the contract for the calculator rewrite. If code and this file
disagree, this file wins. If a decision is not written here, it is not
agreed: ask the owner, or record the question as a GitHub issue labeled
`ready-for-human`.

Every normative rule has an ID in backticks, such as `C4.2-1`. Each test
carries a comment `// spec: C4.2-1` that names the rule it checks. A script
fails when a rule has no test or when a test names a rule that does not exist.

The price list and contacts pages have their own short specs:
`docs/reference/price-list-spec.md` (IDs `P…`) and
`docs/reference/contacts-spec.md` (IDs `K…`). The product term for a total is
"indicative price" (Bulgarian: „ориентировъчна цена“).

## 1. Scope and order of work

- `C1-1` Pages are rebuilt in this order: `<price-list>`, `<contacts>`,
  `<calculator>`. Each step ends with every gate green before the next starts.
- `C1-2` One shared loader reads `content/site/list-of-prices.json`. The
  price list and the calculator read prices and names only through it.
- `C1-3` Out of scope: webhook, email delivery, the real domain, an
  interactive price catalog. They are listed in `docs/reference/backlog.md`.
- `C1-4` The old contact-handoff naming and its server route are retired and
  are not recreated. New code names the form `contactForm` and its text
  `message`.

## 2. Non-negotiable rules

- `C2-1` Import direction (enforced by dependency-cruiser): an atom imports no
  component. A molecule imports atoms only. An organism imports molecules and
  atoms, never another organism. A template composes organisms. A page
  composes templates. An atom may be used directly by an organism.
- `C2-2` Layer direction: Data (`content/`) → Logic (`src/logic`) → page →
  template → organism → molecule → atom. UI imports `src/contracts` only.
- `C2-3` Hooks are React only: state, events, effects, DOM. A hook contains
  no math, no formatting and no business rules. It calls helpers and stores
  their results.
- `C2-4` Helpers are pure: input in, result out, no state, no React. The one
  impure helper is the storage adapter, which is injected.
- `C2-5` No per-branch code. Branches differ only by JSON. There is no
  `if (branch === …)` in UI or contracts.
- `C2-6` One implementation per concern. No copy and paste, no unused
  exports, no dead files.
- `C2-7` `QuantityInput` is used only inside `QuantityCard`. No other file
  imports it. Every numeric field, including area, is a `QuantityCard`. Every
  option card is a `QuantityCard`; its quantity field shows only when the
  option has a quantity. There is no separate choice card (`ADR-0017`).
- `C2-8` A deviation from a test, linter or script is allowed only with an
  inline comment that says WHY. A decision that changes how the project is
  tested or checked is recorded in an ADR. Gate files are protected (see
  `docs/reference/gates.md`).
- `C2-9` Docs are English with 80-column prose and frontmatter. UI copy is
  Bulgarian and lives in JSON.
- `C2-10` There is no per-file line cap. Function limits stay: complexity 12,
  max params 4, max depth 3, and the function length from ESLint.

## 3. Product shape

| Route                                                 | Role                 | Data                                      |
| ----------------------------------------------------- | -------------------- | ----------------------------------------- |
| `<calculator>`                                        | Hub: the picker only | `content/calculator/calculator-page.json` |
| `<calculator>/{bathroom,interior,exterior,staircase}` | Branch page          | one JSON per branch                       |
| `<contacts>`                                          | Standalone page      | `content/contacts/contacts.json`          |

- `C3-1` The hub shows four tiles and a resume badge. It has no steps, no
  summary and no prices.
- `C3-2` `staircase` keeps its name in the branch id, the JSON and the slug.
- `C3-3` The final screen is a state of the branch page. It is not a step, a
  page or a separate JSON.
- `C3-4` The number of steps comes from the branch JSON. The UI never
  hardcodes it.
- `C3-5` The nav link „Калкулатор“ always goes to `<calculator>`. It deletes
  nothing and resumes nothing by itself.
- `C3-6` The free-visit link is home-only. It is not rendered in the
  calculator.
- `C3-7` The hub uses the full `PageHero`. A branch page uses a compact
  `PageHero` (a `compact` prop: title only, small height). There is no
  automatic scrolling.

```text
hub:      PickerTemplate = PageHero + BranchPicker (4 x BranchPick)
branch:   BranchTemplate = PageHero(compact) + QuestionBoard + SummaryBoard
step:     QuestionBoard visible, SummaryBoard is the live side column
final:    QuestionBoard off, SummaryBoard full width (isFinal)
contacts: SummaryBoard embedded, read-only, next to the form
```

- `C3-8` `BranchTemplate` calls `useQuestionBoard` once and passes slices down
  as props: questions and actions to `QuestionBoard`, the summary view model
  to `SummaryBoard`. It holds no logic of its own.
- `C3-9` `useSummaryBoard` is called inside `SummaryBoard`. It holds UI state
  only: `isFinal`, the mobile bar, scroll, final CTAs, restart, the
  hand-off click.
- `C3-10` `useQuestionBoard` holds answers, quantities, step index,
  validation, the DecisionDialog state, auto-advance and persistence.
- `C3-11` There are two public hooks. A hook over the project's function
  limits is split into files inside its own folder. No third public hook.
- `C3-12` The resume dialog on the hub is local state of `BranchPicker`. It
  is not a hook file.

## 4. Steps, answers and persistence

### 4.1 Answers

- `C4.1-1` A group has `mode`: `exclusive` (one choice replaces the previous)
  or `multiple` (toggle many). One answers helper covers both.
- `C4.1-2` A step has `advance`: `auto` (no Continue button; a satisfied
  selection advances) or `manual` (Back and Continue).
- `C4.1-3` A step may have an `escape` („Не знам…“, above Back and Continue)
  with one effect: `add_inspection_line` or `skip_to_final`.
- `C4.1-4` `measureValue` on a choice registers a measured value (area band,
  stone thickness) that `quantityFrom` rows use later.
- `C4.1-5` An unsatisfied required group turns its `GroupTitle` red, with
  helper text under the title only, never per card. Which groups are required
  is content and is set by the owner later.
- `C4.1-6` The legend renders only when the group has a `titleBg`.

### 4.2 Commit model

- `C4.2-1` A step is committed when Continue is pressed or auto-advance
  fires. Only a commit writes the step's answers to storage.
- `C4.2-2` The step being answered is a draft held in memory. A refresh in the
  middle of a step loses only that draft.
- `C4.2-3` The live summary shows the committed steps plus the draft of the
  current step, so the total changes while the visitor types.
- `C4.2-4` Back on step N>1 shows step N−1 with its committed answers
  prefilled and drops the draft of step N. Nothing is deleted from storage.
- `C4.2-5` Back on step 1 returns to `<calculator>` and deletes nothing.
- `C4.2-6` Committing an earlier step again overwrites that step's answers.
  Later committed steps are kept.
- `C4.2-7` Lines and totals use committed answers of the visible path only.
  Answers of steps outside the visible path are ignored, not deleted.
- `C4.2-8` Continue goes to the next visible step. The resume point is the
  first visible step without a commit.
- `C4.2-9` The final state is reached when the last visible step is committed
  or when a `skip_to_final` escape is taken (`skippedToFinal` in the snapshot).

### 4.3 Storage

| Key (draft)              | Content                                                              | Written           |
| ------------------------ | -------------------------------------------------------------------- | ----------------- |
| `calc:progress:<branch>` | `version`, `tariffVersion`, `savedAt`, `committed`, `skippedToFinal` | on each commit    |
| `calc:handoff`           | the hand-off payload (section 9.2)                                   | on The Hook click |

- `C4.3-1` Each branch has its own progress key, so several branches can be
  interrupted at once.
- `C4.3-2` The 7 days count from the last write of that key. An expired or
  invalid entry is treated as absent, never as an error.
- `C4.3-3` If the stored `tariffVersion` differs from the catalog's, the
  progress is discarded and the hub shows no resume badge.
- `C4.3-4` Progress is deleted only by „Нова калкулация“, „От начало“ in the
  resume dialog (that branch only), manual deletion, or expiry.
- `C4.3-5` The hand-off is deleted only by „Нова калкулация“, manual
  deletion, or expiry. The next Hook click overwrites it.
- `C4.3-6` Storage is read after mount so server and browser markup match.

### 4.4 Resume on the hub

- `C4.4-1` On mount the hub asks the storage adapter which branches have
  fresh progress. Their `BranchPick` shows a `StatusBadge`.
- `C4.4-2` Clicking a tile with progress opens `DecisionDialog`: primary
  „Продължи“, secondary „От начало“. Continue opens the branch, which
  restores the snapshot. Restart clears that branch, then opens it.
- `C4.4-3` A tile without progress opens the branch directly.
- `C4.4-4` Hub copy keys: `resumeBadgeBg`, `resumeTitleBg`,
  `resumeContinueBg`, `resumeRestartBg` in `calculator-page.json`.

### 4.5 Quantity fields

- `C4.5-1` The field accepts a comma or a point as the decimal separator.
- `C4.5-2` The field uses `inputmode="decimal"`.
- `C4.5-3` Each group carries `min`, `max` and `step` in JSON. `max` defaults
  to 1000 when absent.
- `C4.5-4` An empty field or 0 means "not filled". A value outside the limits
  shows the error at the field.

## 5. Branches

| Branch    | Visible steps      | Notes                                              |
| --------- | ------------------ | -------------------------------------------------- |
| bathroom  | 3                  | developed area, demolition, details                |
| interior  | 4                  | pattern surcharge line, `nudgeGroups`, `step: 0.1` |
| exterior  | 4 (10 definitions) | one JSON, `path` field                             |
| staircase | 4                  | `requireEveryQuantity`, `step: 1`                  |

- `C5-1` The bathroom step `tilesAndGrout` (groups `tileFormat` and `grout`)
  is removed from the plan. T04–T07 and F02 stay in the catalog for the price
  list. No calculator option references them.
- `C5-2` Exterior has one JSON. Step 1 `materialPick` chooses `tiles`,
  `raised` or `stone`. Each later step carries `path` with one of those
  values. A step without `path` is common to all paths.
- `C5-3` `filterVisibleSteps` keeps steps whose `path` is empty or equals the
  chosen path. The old `visibleWhen` and `branchGate` conditions are removed.
- `C5-4` Each exterior path shows 4 steps: step 1 plus 3 of its own. The old
  stone steps `stoneBasePrep` and `stoneGroutSeal` are merged into one step,
  „Подготовка и довършителни работи“, with the union of their groups.
- `C5-5` Changing the answer of exterior step 1 makes the old path's answers
  invisible (`C4.2-7`). They are not deleted.

## 6. UI vocabulary (owner-fixed)

- Atoms: `Button` (existing site atom: primary is CTA or Continue, secondary
  is Back), `BranchButton`, `BranchIcon`, `SelectionBox`, `StatusBadge`,
  `QuantityInput`, `ProgressStrip`, `StepIndex`, `StepTitle`, `GroupTitle`.
- Molecules: `BranchPick`, `ProgressBar`, `QuantityCard`
  (holds the invalid-quantity message), `SummaryRow`, `DecisionDialog`
  (two `Button`), `SummaryBar`.
- Organisms: `BranchPicker`, `QuestionBoard`, `SummaryBoard`, `PageHero`.
- Templates: `PickerTemplate`, `BranchTemplate`.

- `C6-1` Nothing in this list is renamed, merged or replaced. A new component
  name needs an owner decision.
- `C6-2` The channel block (WhatsApp, Viber and phone buttons, the
  missing-app message, the desktop number bubble) renders inside
  `SummaryBoard`'s final actions and adds no component name.

## 7. Helpers

All helpers live in `src/contracts/calculator/`, grouped in six area files.
Each helper does one operation. A test file mirrors each area file.

| Area file        | Helpers                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| `flow.ts`        | `parseFlow`, `filterVisibleSteps`, `resolveAdjacentStep`                                                              |
| `catalog.ts`     | `buildCatalogIndex`, `resolveLineLabel`, `buildQuantityNote`, `fillCountTemplate`                                     |
| `answers.ts`     | `selectOption`, `setQuantity`, `parseQuantityInput`, `cleanQuantities`, `applyClearsGroup`, `applyEscape`             |
| `advance.ts`     | `isGroupSatisfied`, `isStepSatisfied`, `findBlockingNudge`, `shouldAutoAdvance`                                       |
| `summary.ts`     | `resolveMultiplier`, `materializeLine`, `collectStepLines`, `partitionLines`, `computeTotal`, `buildSummaryViewModel` |
| `persistence.ts` | `buildSnapshot`, `parseSnapshot`, `isSnapshotFresh`, `buildHandoffPayload`, the storage adapter                       |

- `C7-1` The multiplication exists once, in `materializeLine`.
- `C7-2` A display helper maps committed answers of the visible path, plus the
  current draft, onto `SummaryBoard` rows. It does nothing else.
- `C7-3` The folder has at most 10 files. A gate counts them.
- `C7-4` Helpers that both the price list and the calculator need live once
  in `src/contracts/pricing/`: `formatMinorEur`, `buildPriceLabel` and
  `resolveBadge`, plus the catalog schema. Neither page re-implements them.
- `C7-5` `validateHandoffPayload` and `isHandoffFresh` live in
  `src/contracts/handoff/`, so `<contacts>` can read the hand-off without
  importing calculator code. The calculator imports them too.

## 8. Pricing

- `C8-1` Every price shown is `catalog price × multiplier`.

```text
amountMinor = catalog.amountMinor × multiplier
multiplier  = 1                  when unit === "fixed"
            = entered quantity   when kind === "quantity"
            = measured value     when quantityFrom is set
```

- `C8-2` Quantity rows show `unit price × qty = amount`, such as
  `32 €/м² × 5 м² = 160 €`. `from_price` and fixed rows show `от 1500 €`.
- `C8-3` Rows without a real price are 0 plus a badge. They show no number
  and are not in the total.
- `C8-4` For an option with a `catalogCode`, the name is the catalog row's
  `titleBg`, shared by the question card, the summary line and the price
  list. The branch JSON carries no second name for it. Names are taken from
  the catalog as they are; mismatches are fixed after the owner's testing.
- `C8-5` Kinds:

| `laborPriceKind`      | Amount                             | Badge                 | In total |
| --------------------- | ---------------------------------- | --------------------- | -------- |
| `priced`              | price × multiplier                 | none                  | yes      |
| `from_price`          | price × multiplier (×1 when fixed) | none                  | yes      |
| `included_in_package` | 0                                  | „включено в пакета“   | no       |
| `complimentary_labor` | 0                                  | „подарък (труд)“      | no       |
| `inspection_required` | 0                                  | „след оглед“          | no       |
| `quotation_required`  | 0                                  | „след оглед / оферта“ | no       |

- `C8-6` `from_price` rows stay „от X €“ in the price list and in the
  calculator.
- `C8-7` A pattern surcharge is a separate line: `surchargePercent × base`.
  The base is the tile or stone laying line(s) of the same step. The old
  `laborRateFactor` mechanism is deleted.
- `C8-8` Stairs: `billableWidth = max(width, 1 m)`, `perStep = billableWidth
× price per m`, `lineTotal = count × perStep`. The copy says prices are per
  1 m of tread and that under 1 m counts as 1 m. A shape surcharge is its own
  explicit line (curved +20%, spiral +40%).
- `C8-9` Premium formats are removed. T04 and T05 are normal full-price rows.
- `C8-10` Each line is rounded with `Math.round(amountMinor × multiplier)`.
  The total is the plain sum of rounded counting lines. The total label is
  „от X €“ whenever at least one line counts.
- `C8-11` Display uses EUR with the Bulgarian comma (`38,4 €`).
- `C8-12` A `priced` row without `amountMinor` is a data error caught by the
  content check, never shown as „—“.
- `C8-13` The price list shows the official prices. The calculator gives an
  indicative price that is never guaranteed. The exact price is agreed at a
  site visit.

## 9. SummaryBoard, The Hook and deep links

### 9.1 SummaryBoard modes

- `C9.1-1` One component has three modes: live, final and embedded.
- `C9.1-2` Desktop, step mode: a sticky side column with internal scroll.
- `C9.1-3` Final mode, desktop: full width, page scroll, groups static.
- `C9.1-4` Final mode, mobile: page scroll, and the two groups are collapsed
  accordions („Какво включва (n)“, „Обсъждаме при оглед (n)“).
- `C9.1-5` Step mode, mobile: the board sits below the `QuestionBoard` with
  truncated lines and „+n още“.
- `C9.1-6` `SummaryBar` is sticky at `top: var(--header-height)`, directly
  under the site header. A click scrolls smoothly to the `SummaryBoard`.
- `C9.1-7` `SummaryBar` is visible only while the `SummaryBoard` is off
  screen. They are never visible together. Its label points down or is
  neutral, never up.

### 9.2 The Hook

- `C9.2-1` The hand-off happens only on the Hook click. Reaching the final
  state does nothing by itself.
- `C9.2-2` „Нова калкулация“ returns to `<calculator>` and clears that
  branch. It does not open `<contacts>`.
- `C9.2-3` The payload is the final SummaryBoard's own output: `version`,
  `savedAt`, `tariffVersion`, `branch`, `lines[]` (label, note, amount,
  badge), `total` (label and value), `service` (the contacts
  `serviceCategories` value; staircase maps to `stairs`) and the few `finalBg`
  strings the board header needs. It holds no raw answers and no personal
  data.
- `C9.2-4` The payload is written to `calc:handoff`, then the page opens
  `<contacts>`.

### 9.3 Deep links (later, after the calculator)

- `C9.3-1` Channels are `wa.me`, `viber://` and `tel:`. They carry the text
  of the contacts message field. Nothing is posted or stored remotely.
- `C9.3-2` Mobile opens the app with the message prefilled where the platform
  allows it, and `tel:` opens the dialer with the number ready.
- `C9.3-3` Desktop opens the app if present. Otherwise it shows the
  missing-app message. The phone channel shows the number in a bubble.
- `C9.3-4` There is no clipboard copy. Email delivery and a webhook come after
  the domain move.

## 10. Copy sources

- `C10-1` Hub: `calculator-page.json` (hero keys, `pickerLabelBg`,
  `pickerDurationBg`, `categories`, the four `resume*` keys).
- `C10-2` Branch: its own JSON carries all text shown on that page.
- `C10-3` Offer lines: catalog `titleBg` plus `pricing-display-labels.json`.
- `C10-4` No shared UI copy file. Each page JSON is self-contained.
- `C10-5` New Bulgarian copy is drafted by the orchestrator and approved by
  the owner in batches.

## 11. Tests and gates

- `C11-1` One rule, one test. A test without a rule ID is not written.
- `C11-2` Helper tests: one file per area, pure inputs and outputs.
- `C11-3` Golden scenarios: 5 to 8 answer sets per branch with the exact
  expected lines and total, confirmed by the owner. One parameterized test
  runs them all.
- `C11-4` Persistence tests cover the commit model, TTL, `tariffVersion` and
  invalid snapshots.
- `C11-5` Atoms and molecules keep their approved tests. Each organism has
  one smoke test. Each branch has one end-to-end flow in CI.
- `C11-6` Coverage thresholds (85% lines, 80% branches) apply only to
  `src/contracts/calculator/**`, `src/contracts/pricing/**`,
  `src/contracts/handoff/**` and `src/logic/pricing/**` (the catalog loader),
  as `docs/reference/gates.md` section 3 sets them.
- `C11-7` Content check: each branch JSON is validated by its schema, and
  the check goes from option to catalog only. A priced option has a
  `catalogCode`. An option with a code has no own `titleBg`. The code exists
  in the catalog. `path` is `tiles`, `raised` or `stone`.

## 12. Build order

1. Documents audit: `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `GLOSSARY.md`,
   `GLOSSARY-MAP.md` against this spec.
2. Tooling reset so the empty shell passes the new gates, then the commit of
   the deletions.
3. `<price-list>`, `<contacts>` (without the summary read).
4. Atoms and molecules (existing approved ones are kept), helpers, hooks,
   organisms, templates, hub, bathroom.
5. Interior, exterior, staircase, one at a time.
6. Contacts summary read, mobile extras, final gate run.

Dependency versions are frozen until step 6 is green.

## 13. Open items

- The required groups per step are content set by the owner after the first
  build.
- Catalog names that differ from the old card text are fixed after the
  owner's testing.
- Deep link details (section 9.3) are specified when the calculator is done.

## 14. Enforcement map

A rule is checked by a test that cites its ID, unless it is listed here. The
spec-ids check reads this section.

- gate (a linter or a script checks it, no test needed): `C2-1`, `C2-2`,
  `C2-5`, `C2-7`, `C2-8`, `C2-9`, `C2-10`, `C4.4-4`, `C5-2`, `C7-3`, `C8-12`,
  `C10-4`, `C11-1`, `C11-7`.
- manual (the reviewer agent or the owner reads it): `C1-3`, `C1-4`, `C2-3`,
  `C2-4`, `C2-6`, `C3-7`, `C3-8`, `C3-9`, `C3-10`, `C3-11`, `C3-12`, `C6-1`,
  `C6-2`, `C7-1`, `C7-2`, `C7-4`, `C7-5`, `C8-13`, `C9.1-2`, `C9.1-3`,
  `C9.1-4`, `C9.1-5`, `C9.1-6`, `C9.1-7`, `C9.3-1`, `C9.3-2`, `C9.3-3`,
  `C9.3-4`, `C10-1`, `C10-2`, `C10-3`, `C10-5`, `C11-2`, `C11-3`, `C11-4`,
  `C11-5`, `C11-6`.
