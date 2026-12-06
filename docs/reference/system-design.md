---
kind: standard
id: calculator-system-design
title: "Calculator v2 — system design"
status: active
created: 2026-12-06
updated: 2026-12-06
owner: human
related:
  - STATE.md
  - calculator-target-ui-rebuild.md
  - calculator-ui-inventory.md
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - ../../GLOSSARY.md
  - ../../GLOSSARY-MAP.md
---

## Calculator v2 — system design

Tracked design chapters synced from [STATE.md](STATE.md) Phase 0 docs
lock. On conflict, **STATE.md wins**.

## 2. Product shape (agreed)

### 2.1 Routes

| Route                                                    | Role                                                                                 | Data                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `<calculator>`                                           | Hub. Only the picker. Starts and ends on this slug.                                  | `content/calculator/calculator-page.json` (hub copy + categories only) |
| `<calculator>/<bathroom\|interior\|exterior\|staircase>` | Independent branch page, 1–N steps from JSON (exterior: 11 definitions, 4–5 visible) | one JSON per branch                                                    |
| `<contacts>`                                             | Standalone page: own contact form + read-only SummaryBoard when The Hook attaches it | `content/contacts/contacts.json`                                       |

- Hub job ENDS with a branch tile click. No steps, no Summary, no prices
  logic on the hub.
- Branch step count comes from its JSON; UI does not know or hardcode it.
  Exterior's JSON holds 11 step definitions for 3 material paths; a visit
  shows only the visible path (4 for tiles/raised, **5 for stone — owner
  confirmed 2026-12-05**).
- `staircase` keeps its name everywhere — branch id, `staircase.json`, and
  the `/calculator/staircase` slug — exactly as in today's code. No rename.
- Final screen is a **state of the branch flow**, not a 5th step, not a
  separate page/template, not a separate JSON.
- The hub JSON filename stays `calculator-page.json` and holds **only hub
  page copy**: `heroEyebrowBg`, `heroTitleBg`, `heroLeadBg`,
  `pickerLabelBg`, `pickerDurationBg`, and `categories` (4 × `id`,
  `titleBg`, `descriptionBg`). Everything else currently in it is not hub
  copy and moves to its own page/board copy (see §2.2).
- The free-visit link („Не сте сигурни? Заяви оглед“) is **home-only**. It
  is not part of the calculator and must not be rendered on the hub or a
  branch; remove it from the picker.
- The hero copy is page copy but currently lives in the hub JSON; the owner
  accepts that for now (a dedicated page-hero source can come later).
- The nav link „Калкулатор“ always lands on `<calculator>`, even when the
  visitor is already on the hub or on a branch: a click is a fresh hub.

### 2.2 Ownership

````text
hub:      PickerTemplate = PageHero + BranchPicker = 4 × BranchPick
branch:   BranchTemplate = PageHero + QuestionBoard + SummaryBoard
step:     QuestionBoard visible, SummaryBoard is the live right column
final:    QuestionBoard off, SummaryBoard full width (isFinal)
contacts: SummaryBoard embedded read-only next to the form/channels
```text

- `BranchTemplate` only switches layout; it owns no state and no copy.
- `SummaryBoard` owns the final screen and its CTAs (The Hook, restart).
- `useSummaryBoard` holds `isFinal`, the mobile bar, final CTAs, restart and
  the hand-off. It computes nothing.
- `useQuestionBoard` holds answers, quantities, step index, validation,
  DecisionDialog, auto-advance, and transfers the computed results to
  SummaryBoard. It computes nothing either — helpers do.
- Copy sources: hub = `content/calculator/calculator-page.json` (hero,
  picker label, duration, categories); branch = its own JSON, which carries
  **all** text shown on that branch page (`titleBg`, `questionBg`, `hintBg`,
  groups/options, `escape`, `prompt`, `finalBg`, and the chrome:
  Back/Continue, step progress, quantity error, offer bar, `finalLayout`,
  channel labels); contacts = `content/contacts/contacts.json` (its own
  copy, plus the one minimal optional read below); offer lines = catalog
  `titleBg` + `pricing-display-labels.json`. **No shared UI copy file** —
  each page JSON is self-contained.
- `<contacts>` is a **standalone page**: it works with or without the
  calculator. A minimal optional change is allowed — it reads the stored
  summary from `localStorage` when present. No calculator math; if the
  summary is absent, it renders the plain contacts page. The summary data is
  not stored in `contacts.json`.

### 2.3 Agreed mermaid (source of truth for the picture)

```mermaid
flowchart TB
  subgraph HUB["<calculator> — own JSON; starts and ends here"]
    PT["PickerTemplate"] --> BPO["BranchPicker"] --> BPX["BranchPick ×4"]
  end
  BPX -- "click = end of hub" --> BT
  subgraph BRANCH["<calculator>/<branch> — independent; 1–N steps"]
    BT["BranchTemplate — one for all 4"] --> QB["QuestionBoard"]
    BT --> SB["SummaryBoard"]
    QB --> STEPS["steps 1..N from JSON"]
    STEPS -- "validation / auto-advance / dialog" --> STEPS
    STEPS -- "last step → final" --> SB
  end
  J["bathroom · interior · exterior · staircase .json"] --> BT
  PR["list-of-prices.json — shared with <price-list>"] --> HELP
  subgraph SHARED["×1 code for all 4 branches"]
    HELP["helpers: flow · VM · answers · advance · summary · handoff"]
    HK["useQuestionBoard"]
    HS["useSummaryBoard — mobile bar · final CTAs"]
  end
  QB --- HK
  SB --- HS
  HK -.-> HELP
  HS -.-> HELP
  HK == "transfers results" ==> SB
  SB -.->|"new calculation"| PT
  subgraph HOOKPIPE["The Hook"]
    CON["<contacts> — SummaryBoard read-only + form"]
    API["deep links: wa.me / viber / tel with summary text"]
    CON --> API
  end
  SB -- "The Hook hand-off" --> CON
```text

## 3. UI composition (owner-fixed vocabulary)

The Atomic Design target vocabulary below is **owner-fixed**. It is the
contract for the rebuild; nothing may be renamed, merged, or replaced by
current-code names. Today's files only provide the _starting
implementations_ and are mapped onto these names in §6.2 (GLOSSARY-MAP).

Atoms: `Button` (existing site atom, reused — `primary` = CTA/Continue,
`secondary` = Back; no calculator-specific pill), `BranchButton` (square
picker tile button, as today), `BranchIcon` (icon image inside the tile),
`SelectionBox`, `StatusBadge`, `QuantityInput`, `ProgressStrip`, `StepIndex`,
`StepTitle`, `GroupTitle`.

Molecules: `BranchPick` = `BranchButton` + `BranchIcon` + title/description;
`ProgressBar` = `ProgressStrip` + `StepIndex`; `ChoiceCard` = `SelectionBox` +
`StatusBadge?`; `QuantityCard` = `SelectionBox` + `QuantityInput` +
`StatusBadge?` (invalid-quantity message here); `SummaryRow` = `StatusBadge?`

- label/amount; `DecisionDialog` = 2 × `Button`; `SummaryBar` = `Button` +
  total text.

`DecisionDialog` uses the same `Button` atom (primary = Yes, secondary = No);
there is no separate dialog button and no size variant — checked in the
current `PromptDialog`.

Organisms: `BranchPicker` = 4 × `BranchPick`; `QuestionBoard` =
`ProgressBar`, `StepTitle`, `GroupTitle`(s), `ChoiceCard`/`QuantityCard`,
`Button`, `DecisionDialog` when open; `SummaryBoard` = `SummaryRow`(s),
`StatusBadge`, final `Button`s, `SummaryBar` when shown; `PageHero`.

Templates: `PickerTemplate` = PageHero + BranchPicker; `BranchTemplate` =
PageHero + QuestionBoard + SummaryBoard.

Audit verdict (2026-12-05): this vocabulary **suffices** — every feature in
all four branch JSONs maps onto one of the components above with **nothing
new** beyond it (see §3.1). The only markup without a current equivalent is
the channel block (WhatsApp / Viber / phone, missing-app message, desktop
number bubble); it is rendered inside `SummaryBoard` final actions and adds
no component name. The six helper areas and two hooks cover the behavior
side the same way.

### 3.1 Branch coverage audit (2026-12-05)

Every feature present in the four JSON files maps onto the owner-fixed
vocabulary in §3; nothing in the data needs a control beyond it.

| Branch    | Steps                                            | Data features                                                                                                                                                                             | Covered by                                                                  |
| --------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| bathroom  | 3 in the plan (4 in today's JSON)                | escape ×2, prompt (debris), auto ×1, required ×1, `routesToFinal`, `clearsGroup`, `includedInPackage`, `measureId`, `quantityFrom`, toggle groups, from-price B01/B06/B08, B07 „по оглед“ | `ChoiceCard` / `QuantityCard`, `GroupTitle`, `DecisionDialog`, `SummaryRow` |
| interior  | 4                                                | `nudgeGroups`, escape, prompt, `step: 0.1`, `quantityFrom` ×8, `clearsGroup`, toggle groups, from-price D02/D08/D14/D15                                                                   | same + per-group nudge copy under `GroupTitle`                              |
| exterior  | 11 definitions (4 visible tiles/raised, 5 stone) | `visibleWhen`/`branchGate` ×23, `requiredGroups` ×5, `nextHintBg` ×5, escape ×2, prompt, `descriptionBg` ×31, `measureId` ×6, `step: 0.1`                                                 | flow helper filters steps; same UI                                          |
| staircase | 4                                                | `nudgeGroups`, `requireEveryQuantity`, `measureId`, `quantityFrom`, `step: 1`, from-price R04/R06                                                                                         | same + group validation                                                     |

Cross-branch surfaces: free / included / inspection badges (`StatusBadge`),
„от X €“ price label (`SummaryRow`), summary groups and accordions
(`SummaryBoard`), total and disclaimer (`SummaryBoard`), `SummaryBar`, final
channels and restart (`SummaryBoard` final CTAs).

Only new markup without a current equivalent: the WhatsApp / Viber / phone
buttons, the missing-app message, and the desktop number bubble. They are
rendered inside `SummaryBoard`'s final actions and add no component name.

Behavior rules:

- Required-group miss: the `GroupTitle` turns red, helper text under the
  title only — never per-card.
- The legend renders only when the group has a `titleBg` (bathroom step 1
  has none; its last step has two).
- `advance: "auto"` → no Continue button, selection advances; `manual` →
  Back/Continue.
- **SummaryBar is at the TOP**, above the PageHero ("Баня" label), sticky.
  Click = smooth scroll to the SummaryBoard. Visible while the SummaryBoard
  is off-screen; hides when it is visible (incl. final). Owned by
  `useSummaryBoard` (visibility + scroll only). The bar and the board are
  **never visible at the same time**.
- **SummaryBoard taller than the display** (today's product shape, kept):
  - Desktop, step mode: the right column is sticky with an **internal
    scroll** (`max-height` minus the header) — the step stays usable while
    the board scrolls inside its panel.
  - Final mode, desktop: full width, normal **page scroll**, groups static
    (all visible).
  - Final mode, mobile: normal page scroll, but the two groups render as
    **collapsed accordions** („Какво включва (n)“ / „Обсъждаме при оглед
    (n)“), so the board starts short and the total + CTAs are reachable
    without expanding.
  - Step mode, mobile: the live board shows truncated lines with „+n още“;
    the SummaryBar keeps the total visible at all times.
  - Contacts embed: details collapsed behind „Виж детайлите (n)“.
- **Progress persistence:** every answered step survives an accidental
  refresh or close of the page (all steps of the visible path; exterior
  shows 4 or 5 depending on the material — decided: stone keeps 5).
- **Back semantics:** „Назад“ on step 1 returns to `<calculator>` and resets
  the branch to 0. On any later step it goes to the previous step and
  **erases the answers of the step it leaves** (N→N−1 keeps N−1, clears N).
  Going forward again asks that step again.
- The nav „Калкулатор“ link always goes to `<calculator>`, including when
  already there; it never resumes a branch.
- The current SummaryBar label `offerBarJumpLabelBg` is „Към офертата ↑“.
  With the bar on top and scrolling down, the arrow must change (↓ or a
  neutral „Виж офертата“). Copy fix, not a decision.
- Final screen keeps today's product shape; `SummaryBoard` owns final CTAs.
- Exactly 2 hooks + 6 helper areas is the baseline. More are allowed when
  they genuinely follow the frontend skill rules (no unused imports, no
  copy/paste, correct layer direction).
- Six helper areas: flow definition, view models, answers, advance, Summary,
  hand-off. Pure functions only; no React.
- **Group `mode`:** `exclusive` = one selection replaces the previous;
  `multiple` = toggle many. One answers-helper implementation covers both;
  `ChoiceCard` renders either.
- **Step `escape`** = the „Не знам…“ action above Back/Continue. Copy and
  effect come from the branch JSON; two effects exist: `add_inspection_line`
  (adds a „след оглед“ line) and `skip_to_final`. One implementation.
- **`measureValue`** on a choice (area band, stone thickness) registers the
  measured value that later `quantityFrom` rows consume (see §4.1).

## 4. Pricing model (agreed 2026-12-05)

### 4.0 Official prices vs estimate (product statement)

- `<price-list>` is the official page for everything offered. What is
  written there is the price — no separate calculation, no drift.
- `laborPriceKind: "from_price"` rows stay **„от X €“ in both
  `<price-list>` and the calculator**. There are 11 such rows today (B01,
  B06, B08, H05, D02, D08, D14, D15, E04, R04, R06). Reason: a real visit
  can always add work, so the starting amount is a true lower bound; the
  price list is still “exact” because the starting price is exact.
- The calculator is a tool that gives the visitor an **orientational
  estimate**. Its totals are “от”/ориентировъчни and are **never
  guaranteed**; the goal is to be as close as possible to a real offer, but
  it is not a quote. Its unit prices are the same catalog unit prices; only
  the quantities are estimates.
- Both surfaces read the **same `list-of-prices.json`** — for prices AND for
  names. There is one source of truth, exactly as today for prices.

### 4.1 The one rule

**Every price shown anywhere is `catalog price × multiplier`.** The unit
(m², m, piece) is display text; in code it is a multiplier. The quantity the
user types is the second multiplier. Fixed rows multiply by 1. Everything
without a real price is 0 + badge.

```text
amountMinor = catalog.amountMinor × multiplier
multiplier  = 1                    when unit === "fixed"
            = entered quantity     when kind === "quantity"
            = measured value       when quantityFrom (e.g. band area)
```text

Display:

- quantity rows: `unit price × qty = amount`, e.g. `32 €/м² × 5 м² = 160 €`
  (current code renders the note as `5 м² × 32 €/м²` plus the amount — order
  is presentation, the three numbers are fixed).
- fixed / `from_price` rows: `от 1500 €` (no multiplication shown).
- 0 + badge rows: never a number, never in the total.

**Names follow the same single-source rule.** For every option with a
`catalogCode`, the name is the catalog row `titleBg` — the branch JSON does
not carry a second name. The question card, the offer line and
`<price-list>` all render that one title. Options without a code
(included/free) own their name in the branch JSON. If a shorter label is
wanted, shorten the catalog title: one edit updates all three places. No
`cardTitleBg` second name. `descriptionBg` may carry extra explanation
(„до 15 m²“, „без конструкция“); that is a description, not a second name.

### 4.2 Kinds

| `laborPriceKind`      | Amount                             | Badge                 | In total |
| --------------------- | ---------------------------------- | --------------------- | -------- |
| `priced`              | price × multiplier                 | —                     | yes      |
| `from_price`          | price × multiplier (×1 when fixed) | —                     | yes      |
| `included_in_package` | 0                                  | „включено в пакета“   | no       |
| `complimentary_labor` | 0                                  | „подарък (труд)“      | no       |
| `inspection_required` | 0                                  | „след оглед“          | no       |
| `quotation_required`  | 0                                  | „след оглед / оферта“ | no       |

`laborPriceCatalogBg` (one use: F01 „включено в цената“) is a display label
override; the row is still 0 + badge. Keep it as copy, not as a price path.

### 4.3 Worked examples

```text
5 m² × 32 €/m²          = 160 €        shown: 32 €/м² × 5 м² = 160 €
Стандартна баня 1500 × 1 = 1500 €       shown: от 1500 €
Включен формат          = 0 €          shown: badge „включено в пакета“
B07 „Друго“             = 0 €          shown: badge „след оглед“ (routes to final)
```text

### 4.4 Pattern surcharge — decided: separate line

The pattern choice does not change other rows. It creates its own line:

```text
10 m² × 30 €            = 300 €   shown: 10 м² × 30 € = 300 €
Диагонал +20%           =  60 €   shown: Диагонално полагане +20% = 60 €
Избор А                 =  30 €
Избор Б                 =  40 €
Избор В                 =  50 €
──────────────────────────────
Крайна цена             = 440 €   (plain sum)
```text

- Under the hood: `percent × base`, e.g. `0.2 × 300 = 60`.
- **Base = the tile/stone laying line(s) of the same step** (confirmed by
  the owner), not every line on the step.
- No factor folded into other rows; no hidden multiplication.
- **Data change at implementation:** the pattern option carries
  `surchargePercent` (0.2 / 0.3) instead of `laborRateFactor` (1 / 1.2 /
  1.3). `interior.json` gets the explicit field; the contract mechanism is
  deleted.
- Patterns today: `interior.json` `layingPattern` (1 / 1.2 / 1.3) and
  `laborRateFactor` in the contracts. The rewrite replaces that mechanism
  with the explicit surcharge line.

### 4.5 Stairs — decided: minimum 1 m, per-step price, then count

```text
billableWidth = max(width, 1 m)          // under 1 m counts as 1
perStep       = billableWidth × price/m  // price is per 1 m of a tread
lineTotal     = count × perStep
```text

Display (no percentages):

```text
80 cm, 10 treads:
  Мин. размер на стъпало = 1 м → 32 €/стъпало
  10 × 32 = 320 €

120 cm, 10 treads:
  1.2 м × 32 = 38.4 €/стъпало
  10 × 38.4 = 384 €
```text

The math already equals today's `billableLinearMeters = count ×
max(width, min)` × price; only the notes/display change. Add the copy that
prices are per 1 m of tread and that under-1 m treads count as 1 m.

Shape surcharge — decided: a separate explicit line, same principle as the
pattern line. Display e.g. „Извита форма +20% = X“ (spiral +40%). No hidden
percentages inside other rows; the total is a plain sum.

### 4.6 Premium formats — decided: removed

- Owner, 2026-12-05: the premium mechanism is removed. No
  `baseCatalogCode`, no delta calculation.
- T04/T05 become normal full-price rows, exactly like `interior.json`
  already uses them (35/45 €/m² × area). One code, one meaning.
- **The bathroom `tilesAndGrout` step is removed from the new plan** (both
  groups: `tileFormat` and `grout`). This is a plan decision, not a code
  edit now. T04–T07 and F02 stay in the catalog as `<price-list>` rows; no
  calculator option references them. Consequence: the bathroom calculator
  has 3 steps (developed area, demolition, details) and no grout choice.

### 4.7 Rounding, formatting, total

- Round per line: `Math.round(amountMinor × multiplier)`; the total is the
  sum of rounded line amounts.
- Minor units internally; display in EUR with Bulgarian comma (`38,4 €`),
  thousands separated; quantities have a 0.1 step.
- Total label is `от X €` whenever at least one line counts (current
  behavior). The final total is a plain sum of counting lines.
- A `priced` row without `amountMinor` is a data error → caught by a gate,
  not rendered as „—“.

### 4.8 Invariant

The calculator, the final SummaryBoard and `<contacts>` must show the **same
lines and the same total**. The contacts copy is read-only. The client-side
helper is the single source of truth; the stored summary is exactly that
output. Contacts renders it and does not recompute.

## 5. The Hook and contacts

### 5.1 Hand-off

- Happens **only on The Hook click** („Изпрати запитване с тази
  калкулация“). Reaching the final screen does nothing.
- The final screen is a review/staging point: the visitor can go back and
  correct answers. No auto-redirect.
- „Нова калкулация“ returns to `<calculator>` and clears branch state; it
  does not go to `<contacts>`.
- **What is transferred** — the final SummaryBoard's own output, ready to
  render, nothing to recompute:
  - `branch` — bathroom | interior | exterior | staircase;
  - `lines[]` — every row as display text (label, note, amount, badge);
  - `total` — label + value („Ориентировъчен труд“, „от 440 €“);
  - `service` — the `contacts.json` `serviceCategories` value (the
    staircase → `stairs` mapping is done calculator-side, in the transfer
    helper) so contacts preselects „Вид работа“ without knowing calculator
    ids;
  - the few `finalBg` strings the board header needs (title, disclaimer),
    so contacts never reads branch JSON or the catalog.
    No raw answers, no personal data.
- **How** — one `localStorage` key holding one JSON object (`version`,
  `savedAt`, the fields above). Written on The Hook click, then navigate to
  `<contacts>`. Contacts reads the key **only when it exists, unexpired
  (7 days), and shape-valid**; otherwise it renders the plain contacts
  page, never an error. It does not recompute and imports no calculator
  math.
- Cleared by: a new nav „Калкулатор“ click, „Нова калкулация“, manual
  delete, or the 7-day expiry (checked at read).
- The read is an isolated, optional addition: contacts works with or without
  it, and works if the calculator is deleted.
- The old URL-param path (`calculatorBranch`, `calculatorAnswers`,
  `recomputeEstimate`) becomes legacy and can be removed in a separate
  contacts pass; it is not the new transfer path.

### 5.2 Contacts layout — decided

- The final **SummaryBoard is transferred/attached next to the form in
  read-only mode**. Nothing there is editable.
- `<contacts>` stands alone: its form is a normal contact form, not a
  calculator feature. The stored summary is an optional attachment; with it
  the page shows the read-only SummaryBoard, without it it is a plain
  contacts page.
- The attached summary must be the **same lines and total** as the branch
  SummaryBoard; no second Summary implementation on contacts — reuse the
  existing slot.
- With deep-link delivery, the summary text for the channel message is
  built from the same helper output; nothing is posted.

### 5.3 Delivery — decided: deep links, no POST

- Owner, 2026-12-05: delivery goes through deep links (`wa.me` /
  `viber://` / `tel:`) carrying the summary text. **No `POST /api/inquiry`,
  no webhook.** Contacts reads the stored summary from `localStorage`; it
  does not rebuild.
- The contacts page shows the read-only SummaryBoard + the channel buttons.
  The visitor sends from their own app; nothing is stored.
- What a deep link actually does: it opens the app on the chat with the
  message pre-filled **where the platform supports it**. The visitor taps
  Send. We never send, store, or confirm delivery.
- **No clipboard copy anywhere.** If the app is not installed, show a text
  message instead of a dead link (sample: „За съжаление не е открита
  апликацията, моля изберете друга или позвънете.“ — copy to be rewritten).
  `channelCopyConfirmBg` is **dropped** with it.
- **Message composition** (compact, one URL): `channelSummaryHeaderBg`
  („Калкулатор — {branch}“) + the counting lines (label + amount) +
  `channelSummaryTotalBg` („Ориентировъчен труд: {total}“) +
  `photosChannelExtraLineBg` („Моля, изпратете снимки на обекта в същия
  чат.“). The same summary helper builds it; `photosSendLabelBg` stays as a
  hint on the embedded board.
- Phone: on mobile `tel:` opens the dialer with the number ready (the
  visitor only taps the green call button). On desktop, clicking the phone
  channel shows the number in a bubble/popover.
- Photos cannot be attached by a link; the visitor attaches them manually.
  The message must stay compact because of URL length; the same summary
  helper builds it.
- The attached summary persists in `localStorage` until it is deleted, the
  calculator nav link is clicked, or the 7-day TTL expires.
- The calculator uses **deep links**; it does not use `POST /api/inquiry`.
  The POST/email question is kept only as a **comment toward "email"** — to
  be revisited when the email delivery is decided. Nothing else changes.
- Consequences: no honeypot, no server validation, no delivery error
  handling, no inquiry record. Accepted by the owner.
- The standalone contacts form is out of scope for the calculator. If it
  keeps `POST /api/inquiry`, that is its own concern. The calculator never
  posts; The Hook only hands the summary over — the deep links are used on
  contacts.
- Contacts gets only the minimal optional read described above. Its form,
  `POST /api/inquiry` path, and the legacy calculator fields stay as they
  are; a separate contacts pass can clean them later. The calculator itself
  never posts.
- The existing channel helpers (`contactChannelUrls`,
  `useCalculatorContactChannels`, `calculatorChannelSummary`) are the
  starting point; consolidate them into the hand-off helper.
````
