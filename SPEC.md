---
kind: standard
id: spec
title: "Calculator v2 specification"
status: active
created: 2026-12-07
updated: 2026-12-11
owner: human
---

## Calculator v2 specification

This file is the contract for the calculator rewrite. If code and this file
disagree, this file wins. If a decision is not written here, it is not
agreed: ask the owner, or record the question as a GitHub issue labeled
`ready-for-human`. One exception (`C10-9`): where this file is silent on how
the calculator behaves or what it says, the old calculator on `main` is the
reference.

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

- `C3-1` The hub shows four `BranchPick` tiles, one per branch. A tile with
  fresh progress shows the resume badge (`C4.4-1`). The hub has no steps, no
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
- `C3-7` Every `PageHero` on the site (hub, branch pages and the other inner
  pages) follows the viewport, not the page. Below 768px it is compact:
  reduced height and title size, no eyebrow; the lead stays. From 768px it is
  the full band (eyebrow, H1, optional lead). No page picks the mode itself.
  There is no automatic scrolling.

```text
hub:      PickerTemplate = PageHero + BranchPicker (4 x BranchPick)
branch:   BranchTemplate = PageHero + QuestionBoard + SummaryBoard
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
- `C3-13` A `BranchPick` is a `BranchButton` with a `BranchIcon`. The icons
  come from the site icon set (`C14-11`, owner 2026-12-13): `calc-bathroom`,
  `calc-interior`, `calc-exterior` and `calc-stairs`. Tile titles and descriptions
  come from `categories` in `calculator-page.json`, as in the old JSON.
- `C3-14` A branch that is not built yet keeps its tile visible but disabled,
  with a `StatusBadge` „Скоро“. The tile opens nothing. The hub knows it from
  `available: false` on the category in `calculator-page.json`. This lasts
  until the branch is built (build order step 5).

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
  is content: in bathroom only the size group of step 1. Interior and
  staircase also use `nudgeGroups` as on main (`C4.1-11`).
- `C4.1-6` The legend renders only when the group has a `titleBg`.
- `C4.1-7` An option with `clearsGroup` (such as „Няма нужда от къртене“ in
  bathroom, interior and exterior) clears the other picks of its group and
  their quantities. Picking another option of the group clears it.
- `C4.1-8` A group with `requireEveryQuantity` is satisfied only when every
  option in it has a positive quantity. Staircase uses it for its dimensions
  group: „Брой стъпала“ and „Ширина на стъпало“ (cm) are both required.
- `C4.1-9` An option with `routesToFinal` sends the branch to the final state
  when its step is committed. Later steps are skipped. Bathroom „Друг
  размер“ (size group, B07, `inspection_required`) uses it.
- `C4.1-10` A step may carry a `prompt`: a `DecisionDialog` that opens on
  Continue when any option in its `watch` list has a positive quantity. „Да“
  adds the catalog line `yesAddsLineOf`; „Не“ adds nothing. One shared
  mechanism serves the debris prompt of bathroom, interior and exterior (not
  staircase). Its line is R05 („след оглед“).
- `C4.1-11` A step may carry `nudgeGroups`. On the first Continue with a
  nudge group still empty, the step shows that group's `promptBg` and stays.
  The next Continue goes on. This is a soft warning, not a required group.
- `C4.1-12` An escape keeps the step's other answers and quantities. It adds
  its effect; it clears nothing.
- `C4.1-13` On a step change, focus moves to the new step's `StepTitle`, and a
  polite live region announces the progress text („Стъпка x от y“). The page
  does not scroll by itself.
- `C4.1-14` The `DecisionDialog` opens as a modal (`showModal()`): focus moves
  into it and stays there, and a backdrop covers the page. Esc closes it, adds
  no line and keeps the visitor on the step.

### 4.2 Commit model

- `C4.2-1` A step is committed when Continue is pressed or auto-advance
  fires. Only a commit writes the step's answers to storage.
- `C4.2-2` The step being answered is a draft held in memory. A refresh in the
  middle of a step loses only that draft.
- `C4.2-3` The live summary shows the committed steps plus the draft of the
  current step. A typed quantity enters the draft only when its field is
  closed (blur, Enter, or another card picked), not on every keystroke.
- `C4.2-4` Back on step N>1 shows step N−1 with its committed answers
  prefilled and drops the draft of step N. Nothing is deleted from storage.
- `C4.2-5` Back on step 1 returns to `<calculator>` and deletes nothing.
- `C4.2-6` Committing an earlier step again overwrites that step's answers.
  Later committed steps are kept.
- `C4.2-7` Lines and totals use committed answers of the visible path only.
  Answers of steps outside the visible path are ignored, not deleted.
- `C4.2-8` Continue goes to the next visible step. The resume point is the
  first visible step without a commit.
- `C4.2-9` The final state is reached when the last visible step is
  committed, when a `skip_to_final` escape is taken (`skippedToFinal` in the
  snapshot), or when a step is committed with a `routesToFinal` option
  (`C4.1-9`).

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
  fresh progress. Their `BranchPick` shows the resume `StatusBadge`
  „Започната“ in its muted (grey) variant. On tile hover the badge lights up
  in the „след оглед“ badge colours.
- `C4.4-2` Clicking a tile with progress opens `DecisionDialog`: primary
  „Продължи“, secondary „От начало“. Continue opens the branch, which
  restores the snapshot. Restart clears that branch, then opens it.
- `C4.4-3` A tile without progress opens the branch directly.
- `C4.4-4` Hub copy keys in `calculator-page.json`, with their text:

| Key                | Text                                                          |
| ------------------ | ------------------------------------------------------------- |
| `resumeBadgeBg`    | „Започната“                                                   |
| `resumeTitleBg`    | „Да продължим ли оттам, докъдето стигнахте?“                  |
| `resumeBodyBg`     | „Имате започната калкулация в тази категория. Пазим я 7 дни.“ |
| `resumeContinueBg` | „Продължи“                                                    |
| `resumeRestartBg`  | „От начало“                                                   |

### 4.5 Quantity fields

- `C4.5-1` The field is a text field. It accepts a comma or a point as the
  decimal separator, such as „2,5“.
- `C4.5-2` The field uses `inputmode="decimal"`.
- `C4.5-3` Each quantity option may carry `min`, `max` and `step` in JSON; a
  group value applies to all its options. Defaults when absent: `min` 0,
  `max` 1000, `step` 0.1 for м² and л.м., 1 for pieces and cm.
- `C4.5-4` An empty field or 0 means "not filled". A value outside the limits
  shows the error at the field.
- `C4.5-5` When focus leaves a selected card whose field is empty, 0 or
  invalid, the card is deselected. A positive valid value keeps the card
  selected with its value.
- `C4.5-6` Selecting a card deselects the other selected quantity cards
  whose field is empty (main `cleanEmptyQuantities`). In an `exclusive`
  group, a click on a quantity card while another card of the group is
  selected with a positive value makes the new card a candidate: its field
  opens and the old card keeps its selection and value. The candidate
  replaces the old card only when its value is positive, valid and committed
  (Enter, or focus leaves the card). A candidate left empty, 0 or invalid is
  deselected (`C4.5-5`) and the old card stays as it was.
- `C4.5-7` A click on the check square of a selected `QuantityCard`
  deselects it and clears its value. A click elsewhere on a selected card
  focuses its field, as before.
- `C4.5-8` A quantity option may carry `prefillFrom` with a measure id (such
  as `area`). When it is selected without a value, its field starts with
  that measure's value and stays editable. Without the measure the field
  starts empty. A prefilled value the visitor has not edited follows the
  measure: when the measure changes (Back to its step), the value changes
  with it. An edited value stays as the visitor typed it. The interior step
  `preparation`, group `substrate` (P02, P03, P04, P05) uses quantity
  options with `prefillFrom: "area"`.

## 5. Branches

| Branch    | Visible steps      | Notes                                              |
| --------- | ------------------ | -------------------------------------------------- |
| bathroom  | 4                  | developed area, demolition, tiles, details         |
| interior  | 4                  | pattern surcharge line, `nudgeGroups`, `step: 0.1` |
| exterior  | 4 (10 definitions) | one JSON, `path` field                             |
| staircase | 4                  | `requireEveryQuantity`, `step: 1`                  |

- `C5-1` The bathroom step `tilesAndGrout` (groups `tileFormat` and `grout`,
  both exclusive, `tileFormat` required) comes back from `main` after the
  demolition step, with `main`'s texts. Pricing:
  - `formatStandard` (up to 60 cm) and `groutCement` are in the package. They
    add no line.
  - A format option with `baseCatalogCode` is a per-m² surcharge: its catalog
    price minus the base row's price, times the band's area
    (`quantityFrom: "area"`). T04 − T01 = 35 € − 32 € = 3 €/м²; T05 − T01 =
    45 € − 32 € = 13 €/м². The line reads `25 м² × 3 €`.
  - T06 and T07 have no catalog price. Their line shows the „след оглед“ badge
    (`C8-3`).
  - Epoxy grout (F02) is its full catalog price per m² times the band's area.
    Standard grout costs nothing, so there is no delta.
  - Without a band area (the „Не знам размерите“ escape) these lines show the
    „след оглед“ badge instead of an amount.
  - `baseCatalogCode` lives only in `bathroom.json`. `list-of-prices.json`
    gets no new field.
  - The card of a format with `baseCatalogCode` shows the surcharge, not the
    full price: „+3 € / м²“ for T04, „+13 € / м²“ for T05.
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
- `C5-6` Exterior prices the tiles and raised-floor options the catalog
  prices (owner, #101).
  Options without a catalog row keep their current behaviour. The mapping:

| Option                           | Code | Quantity             |
| -------------------------------- | ---- | -------------------- |
| `materialPick` `raised`          | E06  | `area` (raised path) |
| `tileFormat` `formatStandard`    | E01  | `area`               |
| `tileFormat` `formatLarge`       | E02  | `area`               |
| `tileFormat` new option, 120×120 | E08  | `area`               |
| `tilesDemolishFloor`             | R02  | its own m²           |
| `tilesDemolishScreed`            | R03  | its own m²           |
| `tilesNewScreed`                 | P07  | `area`               |
| `tilesWaterproof`                | H06  | `area`               |

Names follow `C8-4`. The stone path stays without prices (owner,
2026-12-09): its area is a band, not a typed m², so no stone option gets a
catalog code.

## 6. UI vocabulary (owner-fixed)

- Atoms: `Button` (existing site atom: primary is CTA or Continue, secondary
  is Back), `BranchButton`, `BranchIcon`, `SelectionBox`, `StatusBadge`,
  `QuantityInput`, `ProgressStrip`, `StepIndex`, `StepTitle`, `GroupTitle`.
- Molecules: `BranchPick` (holds an optional `StatusBadge`), `ProgressBar`,
  `QuantityCard` (holds the invalid-quantity message), `SummaryRow`,
  `DecisionDialog` (two `Button`), `SummaryBar`, `ContactButton` (kind `call`
  or `mail`, see `K2-4` and `K2-5`).
- Organisms: `BranchPicker`, `QuestionBoard`, `SummaryBoard`, `PageHero`.
- Templates: `PickerTemplate`, `BranchTemplate`.

- `C6-1` Nothing in this list is renamed, merged or replaced. A new component
  name needs an owner decision.
- `C6-2` The channel block (WhatsApp, Viber and phone buttons, the
  missing-app message, the desktop number bubble) renders inside
  `SummaryBoard`'s final actions. The phone channel and its number bubble
  reuse `ContactButton`. The block adds no other component name.
- `C6-3` `StatusBadge` has a muted (grey) variant. It lights up in the
  „след оглед“ badge colours while its parent is hovered.
- `C6-4` A selected `QuantityCard` keeps its own grid cell, on every branch
  and at every width. Its quantity field makes it taller, never wider: its
  row grows and the rows below move down. No other card changes column.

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

- `C8-2` Quantity rows show `qty × unit price`, such as `5 м² × 32 €`; the
  amount stands only once, on the right of the line. `from_price` and fixed
  rows show `от 1500 €`.
- `C8-3` Rows without a real price are 0 plus a badge. They show no number
  and are not in the total.
- `C8-4` For an option with a `catalogCode`, the name is the catalog row's
  `titleBg`, shared by the question card, the summary line and the price
  list. The branch JSON carries no second name for it. Names are taken from
  the catalog as they are; mismatches are fixed after the owner's testing.
- `C8-5` Kinds:

| `laborPriceKind`      | Amount                             | Badge               | In total |
| --------------------- | ---------------------------------- | ------------------- | -------- |
| `priced`              | price × multiplier                 | none                | yes      |
| `from_price`          | price × multiplier (×1 when fixed) | none                | yes      |
| `included_in_package` | 0                                  | „включено в пакета“ | no       |
| `complimentary_labor` | 0                                  | „подарък (труд)“    | no       |
| `inspection_required` | 0                                  | „след оглед“        | no       |
| `quotation_required`  | 0                                  | „след оглед“        | no       |

`inspection_required` and `quotation_required` stay separate kinds in the
catalog data but share one badge, „след оглед“. Its short form
(`offerBadges`) is „Оглед“ for both. No badge uses the word „оферта“.

- `C8-6` `from_price` rows stay „от X €“ in the price list and in the
  calculator.
- `C8-7` A pattern surcharge is a separate line: `surchargePercent × base`.
  The base is the tile or stone laying line(s) of the same step. The old
  `laborRateFactor` mechanism is deleted.
- `C8-8` Stairs: `billableWidth = max(width, 1 m)`, `perStep = billableWidth
× price per m`, `lineTotal = count × perStep`. The copy says prices are per
  1 m of tread and that under 1 m counts as 1 m. A shape surcharge is its own
  explicit line (curved +20%, spiral +40%).
- `C8-9` In the price list T04 and T05 are normal full-price rows. In the
  bathroom calculator a format option with `baseCatalogCode` prices as
  `(catalog price − base price) × area` (`C5-1`). This is the only exception
  to `C8-1`.
- `C8-10` Each line is rounded with `Math.round(amountMinor × multiplier)`.
  The total is the plain sum of rounded counting lines. The total reads
  „от X €“ only while the only counting line comes from the branch's base
  package group (`C8-14`). As soon as any other line counts, it reads the
  plain sum „X €“. A branch without a base package group never shows „от“ in
  the total. The package row itself keeps „от X €“ (`C8-6`).
- `C8-11` Display uses EUR with the Bulgarian comma (`38,4 €`).
- `C8-12` A `priced` row without `amountMinor` is a data error caught by the
  content check, never shown as „—“.
- `C8-13` The price list shows the official prices. The calculator gives an
  indicative price that is never guaranteed. The exact price is agreed at a
  site visit. The final screen shows the disclaimer „Цената е ориентировъчна и
  не е гарантирана. Само труд, без материали. Точната цена се договаря
  при оглед на място.“
- `C8-14` A branch JSON may mark one group as its base package group with
  `basePackage: true`. Bathroom marks its size group (step 1 packages). The
  other branches mark none.
- `C8-15` When no line counts, the total shows „Цената се уточнява при оглед“
  instead of a number. Bathroom „Друг размер“ alone (`C4.1-9`) ends this way.
- `C8-16` The total is always labelled „Ориентировъчна цена“: in the
  calculator and in the hand-off on `<contacts>`. It replaces „Ориентировъчен
  труд“.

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
  badge as `{ variant, label }`), `boardGroups` (the same lines already
  bucketed by the calculator's `partitionLines` when written; contacts does
  not re-bucket), `total` (label and value), `service` (the contacts
  `serviceCategories` value; staircase maps to `stairs`) and the few `finalBg`
  strings the board header needs. It holds no raw answers and no personal
  data. A payload of an older shape is invalid (`K4-1`).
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
- `C9.3-5` Without a phone in env (`NEXT_PUBLIC_CONTACT_PHONE`, `K2-1`) the
  whole channel block (WhatsApp, Viber, phone) is hidden. Only The Hook
  „Изпрати запитване с тази калкулация“ remains.

## 10. Copy sources

- `C10-1` Hub: `calculator-page.json` (hero keys, `pickerLabelBg`,
  `pickerDurationBg`, `categories`, the five `resume*` keys, `soonBadgeBg`).
- `C10-2` Branch: its own JSON carries all text shown on that page.
- `C10-3` Offer lines: catalog `titleBg` plus `pricing-display-labels.json`.
- `C10-4` No shared UI copy file. Each page JSON is self-contained.
- `C10-5` New Bulgarian copy is drafted by the orchestrator and approved by
  the owner in batches.
- `C10-6` Approved hub copy: eyebrow „ОРИЕНТИРОВЪЧНА ЦЕНА“, title
  „Калкулатор за труд“, lead „Разберете колко ще струва вашият ремонт за
  по-малко от минута — отговорете с няколко клика.“ Category titles and
  descriptions come from the old JSON. The disabled-tile badge is „Скоро“.
- `C10-7` Approved branch copy: „Назад“ / „Продължи“; „Изберете вариант, за
  да продължите.“; „Въведете число от {min} до {max}.“; „Обобщение“;
  „+{count} още“; the bar „Към обобщението ↓“; the final title „Вашата
  ориентировъчна цена“; „Какво включва ({count})“ / „Обсъждаме при оглед
  ({count})“; „Нова калкулация“.
- `C10-8` Old texts are reused as they are: questions, hints, „Изпрати
  запитване с тази калкулация“, „Стъпка {current} от {total}“, and the debris
  prompt (`C4.1-10`): title „Да включим ли извозване на отпадъка?“, body „При
  къртене обикновено остава строителен отпадък. При „Да“ добавяме отделна
  позиция в обобщението за извозване и такси за депо — с индивидуална
  стойност след уточнение.“, buttons „Да“ / „Не“.
- `C10-9` Branch behaviour and text follow the old calculator on main
  (90–100 %) plus the changes in this spec. Where this spec is silent on
  them, main is the reference.

## 11. Tests and gates

- `C11-1` One rule, one test. A test without a rule ID is not written.
- `C11-2` Helper tests: one file per area, pure inputs and outputs.
- `C11-3` Golden scenarios: 5 to 8 answer sets per branch with the exact
  expected lines and total, confirmed by the owner. One parameterized test
  runs them all. Bathroom (catalog `2026-rev4`):

| ID  | Answers                                                                                                                                | Total                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| S1  | B01, no demolition                                                                                                                     | „от 1250 €“                    |
| S2  | B06; R01 20 м² (240 €); R02 5 м² (70 €); debris yes (R05 „след оглед“); T04 25 м² × 3 € (75 €); D07 ×1 (100 €); D01 3,5 л.м. (122,5 €) | „2107,5 €“                     |
| S3  | B08; R03 10 м² (180 €); T05 40 м² × 13 € (520 €); F02 40 м² × 16 € (640 €); P12 ×1 (150 €); P13 12 м² (480 €); P14 „след оглед“        | „3970 €“                       |
| S4  | B01; T06 „след оглед“; D09 2,45 л.м. (68,6 €); B03, B04, B05, E05 badges                                                               | „1318,6 €“                     |
| S5  | B01; D01 0,333 л.м. (rounds to 11,66 €)                                                                                                | „1261,66 €“                    |
| S6  | escape „Не знам размерите“; R02 7,25 м² (101,5 €); F02 „след оглед“ (no band area)                                                     | „101,5 €“                      |
| S7  | „Друг размер“ only                                                                                                                     | „Цената се уточнява при оглед“ |
| S8  | B06 committed, Back, B01 recommitted, later steps kept                                                                                 | totals use B01                 |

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
5. Interior, exterior, staircase: one lead, one subagent per branch, built
   from the bathroom pieces.
6. Contacts summary read, mobile extras, final gate run.

Dependency versions are frozen until step 6 is green.

## 13. Site header (every page)

The site header is shared by every page. Its rules live here until the
spec-ids check reads a site-shell spec of its own (`ADR-0031`). Design:
`docs/superpowers/specs/2026-12-11-site-header-design.md`.

- `C13-1` Desktop header (from 1024 px), right side: the call pill, then
  „Заявете оглед“ → `/contacts`, on every page. The call pill is an outlined
  pill with a gold handset icon and the masked phone `+359 89X XXX XXX`. From
  1024 to 1199 px it is a round handset button with the same bubble, so
  „Заявете оглед“ stays on screen; its accessible name is „Обадете се, +359 89X
  XXX XXX“ at every width. The `ThemeMenu` is not in the header.
- `C13-2` The call pill is the call `ContactButton` of `K2-4`: a click opens
  the bubble with `0894 235 435`; an outside click or Esc closes it; with a
  coarse pointer it is a `tel:+359894235435` link. The masked text and the
  link come from env `NEXT_PUBLIC_CONTACT_PHONE`. Without a phone in env the
  header shows no call control.
- `C13-3` Mobile header (below 1024 px), one row left to right: ☰, logo mark,
  „STEFANOV“, a round handset `tel:` link labelled „Обадете се“, „Заяви
  оглед“. The row never wraps or overlaps. From 360 px up there are at least
  8 px between the name and the buttons; below 360 px the name is hidden.
  Sizes grow smoothly from 360 px (compact) to 400 px (full) and stay full up
  to 1023 px: side padding 10→14 px, gap 6→8 px, ☰ width 32→40 px, handset
  38→42 px, „Заявете оглед“ height 40→42 px and side padding 12→16 px, logo
  mark 34→38 px.
- `C13-4` The `ThemeMenu` is in the footer at every width and in the mobile
  menu drawer.
- `C13-5` On mobile, a tap on ☰ and a swipe from the left screen edge both
  open the menu drawer from the left.
- `C13-6` About 5 s after the first page of a visit opens, the closed drawer
  peeks in by 6–7% of the screen width and slides back. Once per visit (the
  browser session), not again on the next page. Never with reduced motion,
  never while the drawer is open, and not after the visitor has opened the
  drawer once.

## 14. Home

The `<home>` rules live here for the same reason as section 13 (`ADR-0031`).
Design: `docs/superpowers/specs/2026-12-11-home-design.md`.

- `C14-1` Section order on every viewport: hero, trust strip, services,
  process, final CTA block, then one projects-and-reviews section (covers
  first, reviews second; one column on mobile).
- `C14-2` At 360 px width `<home>` never scrolls sideways.
- `C14-3` Hero heading: line 1, then line 2 split into a plain part and an
  italic part; only the italic part is set in `<em>`.
- `C14-4` Trust strip: three points in the fixed order 01, 02, 03; each text
  is two lines from Data, and no line ever wraps. From 861 px the number sits
  beside the text; from 751 px to 860 px it sits above the title; at 750 px
  and below the points stack (owner, 2026-12-13).
- `C14-5` The service cards on `<home>` and `<services>` show the same short
  text, the `summary` in `services.json`; the old longer texts are gone (owner,
  2026-12-13).
- `C14-6` Each process step shows an icon and the label „Стъпка N“ (word
  from Data, number from its position). A dashed, slightly winding line joins
  the steps.
- `C14-7` Final CTA block: the heading ends in an italic gold part; no text
  line under the heading; the two buttons have the same size, side by side on
  desktop, one above the other on mobile.
- `C14-8` Reviews marked `sample` show only on dev (`NODE_ENV` development)
  and on Vercel preview (`VERCEL_ENV` preview); everywhere else they are
  dropped (`ADR-0034`). With no review left, the reviews box is not rendered
  and the covers take the full width. The reviews have no heading.
- `C14-9` The first three reviews slide up from below once, when the box
  first enters the screen. Nothing scrolls by itself afterwards; the visitor
  scrolls the rest inside the box. With reduced motion nothing moves.
- `C14-10` Project covers slide left and right: arrows on the cover from
  751 px, swipe on touch. Each arrow takes a click up to 1.5rem around its
  circle, so a near miss does not open the slide link. The covers form a
  loop: after the last cover the first one slides in from the right, in the
  same direction as the other steps, and before the first comes the last
  (owner, 2026-12-13).
- `C14-11` Icons come from one set in `public/media/icons/`. Every icon is an
  SVG mask filled with `currentcolor`, so it takes the colour of the surface it
  sits on. There are no picture icons and no theme-specific files.
- `C14-12` `<home>` copy is the final text of the design spec, verbatim, and
  lives only in `content/` JSON.
- `C14-13` Home animations are the three kinds: heading slide-up, gold
  underline and button shine. With reduced motion nothing moves.
- `C14-14` On every page, two or more pill buttons side by side have the same
  size (`.button-row`, DESIGN-SYSTEM.md "Button row"); stacked on mobile, they
  keep one width too (owner, 2026-12-13).

## 15. Open items

- Catalog names that differ from the old card text are fixed after the
  owner's testing. Until then the catalog changes only by the „м²“ and
  „оферта“ text sweep.
- Deep link details (section 9.3) are specified when the calculator is done.

## 16. Enforcement map

A rule is checked by a test that cites its ID, unless it is listed here. The
spec-ids check reads this section.

- gate (a linter or a script checks it, no test needed): `C2-1`, `C2-2`,
  `C2-5`, `C2-7`, `C2-8`, `C2-9`, `C2-10`, `C4.4-4`, `C5-2`, `C7-3`, `C8-12`,
  `C10-4`, `C11-1`, `C11-7`.
- manual (the reviewer agent or the owner reads it): `C1-3`, `C1-4`, `C2-3`,
  `C2-4`, `C2-6`, `C3-7`, `C3-8`, `C3-9`, `C3-10`, `C3-11`, `C3-12`, `C3-13`,
  `C6-1`, `C6-2`, `C6-3`, `C7-1`, `C7-2`, `C7-4`, `C7-5`, `C8-13`, `C8-14`,
  `C8-16`, `C9.1-2`, `C9.1-3`, `C9.1-4`, `C9.1-5`, `C9.1-6`, `C9.1-7`,
  `C9.3-1`, `C9.3-2`, `C9.3-3`, `C9.3-4`, `C10-1`, `C10-2`, `C10-3`, `C10-5`,
  `C10-6`, `C10-7`, `C10-8`, `C10-9`, `C11-2`, `C11-3`, `C11-4`, `C11-5`,
  `C11-6`, `C14-9`, `C14-11`, `C14-13`.
