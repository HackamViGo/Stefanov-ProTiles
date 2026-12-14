---
kind: standard
id: plan-2026-12-14-service-pages
title: "Plan: service pages — end block, layouts, decking animation, cleanup"
status: active
created: 2026-12-14
updated: 2026-12-14
owner: human
---

# Service Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The four `/services/<slug>` pages match the approved design on phone
and desktop: one shared end block of three buttons, image layouts per page, a
scroll-driven decking animation on exterior, and no temporary copy left.

**Architecture:** One data model replaces three. A page body is a list of
**bands**; each band holds a slice of `sections` and at most one **visual**
(image, before/after compare, or reveal animation). The visual's
`phoneAfterSectionIndex` fixes the phone DOM order; the band fixes the desktop
two-column grid. A pure helper turns bands into CSS grid coordinates, which the
body writes as inline `grid-row` / `grid-column`. `ServiceDetailClassicBody`
and `ServiceDetailZigzagBody` collapse into one `ServiceDetailBody`; the stairs
reveal engine is generalised and the decking animation reuses it. The end block
becomes an organism rendered by the template, full width under the columns.

**Tech Stack:** Next 16 App Router, React 19, `motion` 14.14.0, CSS in
`src/ui/CSS/`, Vitest, Playwright. Media built locally with Pillow 10.2.0.

**Spec:** `docs/superpowers/specs/2026-12-14-service-pages-design.md`

## Global Constraints

- Copy is final (commit `93b7356`). Never edit the Bulgarian text of
  `content/services/*.json` except to delete a key this plan names.
- No Bulgarian literal in `src/**`. Copy arrives from `content/*.json` as props.
- Import direction (`C2-1`): template → organism → molecule → atom. An organism
  never imports another organism. UI never imports `src/logic`.
- Site CSS reads semantic tokens only: no hex, no `--primitive-*`.
- `jscpd` runs with `threshold 0`, `minLines 3`, `minTokens 60` over
  `**/*.{ts,tsx,js,mjs,css}`. Two near-identical components or CSS blocks fail
  the commit hook. Generalise instead of copying.
- `knip` fails on an unused export, file or dependency. Delete what loses its
  last user in the same commit.
- Tests carry `// design: service-pages — <section>`, **not** `// spec: <ID>`.
  There is no `docs/reference/services-spec.md`, and registering one would
  change `scripts/checks/spec-ids.ts`, a protected gate file (owner + ADR).
- Every test file is `tests/**/*.test.ts`, never `.tsx`: `vitest.config.ts`
  includes only that pattern and runs in the `node` environment, and it is a
  protected gate file. There is no testing-library here. A component test
  renders with `renderToStaticMarkup` from `react-dom/server` and asserts on
  the markup, as `tests/ui/organisms/contacts/contactsPageLayout.test.ts` does.
  Server-rendered markup is what you assert: a control that becomes a link only
  after hydration is a `<button>` in the string.
- Dependency versions are frozen. Add no package.
- `.artefacts/` and `.scratch/` are gitignored and local: a build step reads
  them and writes its output into the repo.
- Do not run `check:commit` or `check:push` by hand; read the hook's result.
- Breakpoint for "desktop" in these pages is `900px`, as the stairs reveal uses.

## Review Focus

1. **No phone configured.** `NEXT_PUBLIC_CONTACT_PHONE` unset → the call button
   is absent and the two remaining buttons still fill the row on both
   breakpoints. Test in Task 2.
2. **A section no band claims, or claimed twice.** The parser must throw, not
   drop the owner's copy silently. Test in Task 3.
3. **`phoneAfterSectionIndex` out of range or duplicated.** Two visuals after
   the same section would render in an undefined order. The parser must throw.
   Test in Task 3.
4. **Reduced motion on the decking animation.** Only the final photo shows, and
   the sticky track must not keep its scroll height, or the page gains a long
   empty stretch. Test in Task 7.
5. **A 320px phone with the longest labels.** The button row must wrap or clip
   the number inside the viewport; the page never scrolls sideways. Test in
   Task 8.

---

### Task 1: Shared call action

**Files:**

- Modify: `src/contracts/site/siteChrome.ts`
- Modify: `src/logic/site/loadSiteChrome.ts:60-66`
- Test: `tests/contracts/site/siteChrome.test.ts` (create)

**Interfaces:**

- Produces: `type SiteCallAction = { phone: string; maskedLabel: string; label: string }`
  and `buildCallAction(phone: string | null, label: string): SiteCallAction | null`,
  both exported from `src/contracts/site/siteChrome.ts`. Task 2 and the loader
  in Task 2 consume them.

- [ ] **Step 1: Write the failing test**

```ts
// design: service-pages — End of every page
describe("buildCallAction", () => {
  it("returns null when no phone is configured", () => {
    expect(buildCallAction(null, "Обадете се")).toBeNull();
  });
  it("masks the number and keeps the label", () => {
    expect(buildCallAction("+359881234567", "Обадете се")).toEqual({
      phone: "+359881234567",
      maskedLabel: "+359 88 X XXX XXX",
      label: "Обадете се",
    });
  });
});
```

Read `formatMaskedPhone` in `src/contracts/contacts/contactChannels.ts:74-83`
first and copy its real output into `maskedLabel`; the string above shows the
shape, not a verified value.

- [ ] **Step 2: Run the test and watch it fail**

Run: `pnpm exec vitest run tests/contracts/site/siteChrome.test.ts`
Expected: FAIL, `buildCallAction is not a function`.

- [ ] **Step 3: Implement `buildCallAction` in `src/contracts/site/siteChrome.ts`**

Export the `SiteCallAction` type and use it in the existing
`header.call: SiteCallAction | null` field, replacing the inline object type at
`src/contracts/site/siteChrome.ts:32`.

- [ ] **Step 4: Use it in the loader**

Replace the inline ternary at `src/logic/site/loadSiteChrome.ts:60-66` with
`buildCallAction(phone, navigation.callLabel)`.

- [ ] **Step 5: Run the tests**

Run: `pnpm exec vitest run tests/contracts tests/logic/site`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/contracts/site/siteChrome.ts src/logic/site/loadSiteChrome.ts tests/contracts/site/siteChrome.test.ts
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "refactor(site): one builder for the header call action"
```

---

### Task 2: One end block for every service page

The gold question, three buttons, then the `body` line — full page width under
the columns. `cta.note`, the contacts link and the projects link go.

**Files:**

- Create: `content/services/service-actions.json`
- Create: `src/logic/services/loadServiceActions.ts`
- Create: `src/ui/components/organisms/services/ServiceDetailEnding.tsx`
- Create: `src/ui/CSS/services/detail.css`
- Modify: `content/services/{bathroom,interior,exterior,stairs}.json` (`cta` block)
- Modify: `project.config.json` (`data.serviceActions`)
- Modify: `src/contracts/services/serviceDetailPage.ts:52-71` (`ServiceDetailCta`)
- Modify: `src/logic/services/parseServiceDetailData.ts:94-117`
- Modify: `src/logic/services/loadServiceDetailPage.ts`
- Modify: `src/ui/components/templates/services/ServiceDetailPageTemplate.tsx`
- Modify: `src/ui/components/molecules/services/ServiceDetailBlocks.tsx:78-135` (delete `ServiceDetailEnding` and its private `ServiceDetailCta`)
- Modify: `src/ui/components/organisms/services/ServiceDetailClassicBody.tsx:102`, `ServiceDetailZigzagBody.tsx:80` (stop rendering the ending)
- Modify: `src/ui/CSS/globals.css` (import the new sheet), `src/ui/CSS/site/sections.css:557-610` (move the cta rules out)
- Test: `tests/logic/services/parseServiceDetailData.test.ts` (create), `tests/ui/organisms/services/ServiceDetailEnding.test.tsx` (create)

**Interfaces:**

- Consumes: `SiteCallAction`, `buildCallAction` (Task 1).
- Produces: `ServiceDetailCta = { heading: string; body: string; calculatorHref: string }`;
  `ServiceDetailActions = { calculatorLabel: string; inspectionHref: string; inspectionLabel: string; call: SiteCallAction | null }`
  on `ServiceDetailPageViewModel.actions`;
  `ServiceDetailEnding(props: { cta: ServiceDetailCta; actions: ServiceDetailActions }): ReactElement`.
  Tasks 4 and 7 render the template that holds it.

- [ ] **Step 1: Write the content**

`content/services/service-actions.json`:

```json
{
  "calculatorLabel": "Към Калкулатора"
}
```

`inspectionHref` / `inspectionLabel` are **not** new copy: they are
`contactHref` / `contactLabel` from `content/site/navigation.json`
(`/contacts`, „Заявете оглед“), and the call label is `navigation.callLabel`.
One copy of each string, as the spec chose.

In each of the four `content/services/*.json`, the `cta` block keeps exactly
`heading`, `body`, `calculatorHref`. Delete `calculatorLabel`, `note`,
`contactsHref`, `contactsLabel`, `projectsHref`, `projectsLabel`.

Add `"serviceActions": "content/services/service-actions.json"` to
`project.config.json` → `data`.

- [ ] **Step 2: Write the failing parser test**

```ts
// design: service-pages — End of every page
it("rejects a cta that still carries the temporary note", () => {
  expect(() => parseServiceDetailData(withCtaKey("note", "x"), "bathroom")).toThrow();
});
it("rejects a cta that still links to contacts or projects", () => {
  expect(() => parseServiceDetailData(withCtaKey("contactsHref", "/contacts"), "bathroom")).toThrow();
  expect(() => parseServiceDetailData(withCtaKey("projectsHref", "/projects"), "bathroom")).toThrow();
});
```

A removed key must be rejected, not ignored: a leftover key in content means
copy nobody renders. Add the unknown-key check to the `cta` branch of
`parseServiceDetailData`.

- [ ] **Step 3: Write the failing component test**

```tsx
// design: service-pages — End of every page
const actions = { calculatorLabel: "Към Калкулатора", inspectionHref: "/contacts", inspectionLabel: "Заявете оглед", call: null };

it("renders two buttons and no call button when no phone is configured", () => {
  render(<ServiceDetailEnding cta={cta} actions={actions} />);
  expect(screen.getByRole("link", { name: "Към Калкулатора" })).toHaveAttribute("href", cta.calculatorHref);
  expect(screen.getByRole("link", { name: "Заявете оглед" })).toHaveAttribute("href", "/contacts");
  expect(screen.queryByRole("link", { name: /Обадете се/ })).toBeNull();
});

it("renders the call button when a phone is configured", () => {
  render(<ServiceDetailEnding cta={cta} actions={{ ...actions, call: { phone: "+359881234567", maskedLabel: "…", label: "Обадете се" } }} />);
  expect(screen.getAllByRole("link")).toHaveLength(3);
});

it("renders the heading before the buttons and the body after them", () => { /* assert DOM order */ });
```

Copy the render helper from an existing test under `tests/ui/organisms/`.

- [ ] **Step 4: Run both tests and watch them fail**

Run: `pnpm exec vitest run tests/logic/services tests/ui/organisms/services`
Expected: FAIL, module not found.

- [ ] **Step 5: Implement the loader**

`loadServiceActions(): ServiceDetailActions` in
`src/logic/services/loadServiceActions.ts`: reads
`content/services/service-actions.json` for `calculatorLabel`, reads
`content/site/navigation.json` through the existing `parseNavigationData` for
`contactHref` / `contactLabel` / `callLabel`, reads the phone with
`readPublicContactInfo()`, and calls `buildCallAction` (Task 1). Throw on an
empty `calculatorLabel`. `loadServiceDetailPage` attaches the result as
`actions` on the view model. `content/site/` is shared by every route, so no
`cross-page-whitelist.yaml` entry is needed.

- [ ] **Step 6: Implement the organism**

`ServiceDetailEnding` renders, in this order: `p.service-detail__ending-prompt`
with `role="doc-subtitle"` holding `cta.heading`; `div.service-detail__ending-actions`
holding the three controls; `p` holding `cta.body`. Calculator and inspection
use `Button` (`atoms/Button.tsx`); the call uses `ContactButton` with
`kind="call"`, `phone={actions.call.phone}`, `label={actions.call.label}` —
`ContactButton` already returns `null` without a phone
(`molecules/ContactButton.tsx:157-173`), so pass it only when `call` is set.

The template renders it after the body organism, inside the page `Container`,
outside the band grid.

- [ ] **Step 7: Write the CSS**

`src/ui/CSS/services/detail.css`, imported from `globals.css` after
`site/sections.css`. Move `.service-detail__cta*` and `.service-detail__mid-prompt`
out of `site/sections.css:444-455, 557-610` under the new names. Desktop
(`≥900px`): the three controls side by side, equal width, the row as wide as
the text above it. Phone: the calculator button on its own first row; the
inspection and call buttons share the second row at equal width, with
`min-width: 0` and `overflow: hidden` on the call label so a long number clips
at the end instead of widening the page.

- [ ] **Step 8: Run the tests**

Run: `pnpm exec vitest run tests/logic/services tests/ui && pnpm run lint:style`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "feat(services): one end block with three shared actions"
```

---

### Task 3: The band model — contract, parser, grid helper

Pure layer only. No component changes; the old `zigzag`, `storyCompare` and
`stairsReveal` fields stay in place so the app still builds.

**Files:**

- Create: `src/contracts/services/serviceDetailBands.ts`
- Modify: `src/contracts/services/serviceDetailPage.ts`
- Create: `src/logic/services/parseServiceDetailBands.ts`
- Test: `tests/contracts/services/serviceDetailBands.test.ts`, `tests/logic/services/parseServiceDetailBands.test.ts`

**Interfaces:**

- Produces, from `src/contracts/services/serviceDetailBands.ts`:

```ts
export type ServiceDetailVisual =
  | { kind: "image"; src: string; alt: string; shape: "landscape" | "portrait"; phoneAfterSectionIndex: number }
  | { kind: "compare"; beforeSrc: string; beforeAlt: string; afterSrc: string; afterAlt: string; sliderLabel: string; phoneAfterSectionIndex: number }
  | { kind: "reveal"; reveal: ServiceDetailReveal; phoneAfterSectionIndex: number };
// In content a reveal visual carries `revealRef: string`, the base name of a
// manifest under `content/services/`. The parser resolves it into `reveal`, so
// a 36-layer manifest never lands in a copy file.

export type ServiceDetailBand = {
  sectionIndexes: number[];
  visual?: ServiceDetailVisual;
  visualSide?: "start" | "end";
};

export type ServiceDetailGridItem = {
  kind: "section" | "visual";
  /** Section index, or the index of the band that owns the visual. */
  index: number;
  /** 1-based grid row at ≥900px. */
  row: number;
  /** 1-based grid column at ≥900px; 0 means "span both columns". */
  column: number;
  rowSpan: number;
};

export function buildServiceDetailGrid(bands: ServiceDetailBand[]): ServiceDetailGridItem[];
```

  `serviceDetailBands.ts` also becomes the home of `ServiceDetailReveal` and its
  layer type: move them out of `serviceDetailPage.ts` (where they are
  `ServiceDetailStairsReveal` / `…Step` at `:88-121`) and re-export nothing.
  `serviceDetailPage.ts` then imports from `serviceDetailBands.ts` and never the
  other way, so there is no import cycle for `dependency-cruiser` to reject.
  Task 5 edits the reveal types in their new home. Task 4 consumes
  `buildServiceDetailGrid`.
- Produces, from `src/logic/services/parseServiceDetailBands.ts`:

```ts
export function parseServiceDetailBands(
  raw: unknown,
  path: string,
  sectionCount: number,
  resolveReveal: (ref: string) => ServiceDetailReveal,
): ServiceDetailBand[];
```

  `loadServiceDetailPage` passes a resolver that reads
  `content/services/<ref>.json` through `parseServiceDetailReveal`; the tests
  pass a stub, so the parser stays free of I/O.

- [ ] **Step 1: Write the failing helper test**

The returned array is in **phone DOM order**: visuals with
`phoneAfterSectionIndex === -1` first, then each section in index order, each
followed by any visual whose `phoneAfterSectionIndex` equals that index.

```ts
// design: service-pages — Interior
it("places the interior bands", () => {
  const bands = [
    { sectionIndexes: [0, 1, 2], visual: img("1.avif", 1), visualSide: "end" },
    { sectionIndexes: [], visual: img("2.avif", 5) },
    { sectionIndexes: [3, 4, 5], visual: img("3.avif", 3), visualSide: "start" },
  ];
  expect(buildServiceDetailGrid(bands)).toEqual([
    { kind: "section", index: 0, row: 1, column: 1, rowSpan: 1 },
    { kind: "section", index: 1, row: 2, column: 1, rowSpan: 1 },
    { kind: "visual", index: 0, row: 1, column: 2, rowSpan: 3 },
    { kind: "section", index: 2, row: 3, column: 1, rowSpan: 1 },
    { kind: "section", index: 3, row: 5, column: 2, rowSpan: 1 },
    { kind: "visual", index: 2, row: 5, column: 1, rowSpan: 3 },
    { kind: "section", index: 4, row: 6, column: 2, rowSpan: 1 },
    { kind: "section", index: 5, row: 7, column: 2, rowSpan: 1 },
    { kind: "visual", index: 1, row: 4, column: 0, rowSpan: 1 },
  ]);
});

// design: service-pages — Exterior
it("places the exterior bands", () => { /* [0]+reveal side end, then [1,2]+image side start */ });

// design: service-pages — Bathroom
it("places one band with the compare visual beside the whole text", () => { /* rows 1..4 col 1, visual rows 1-4 col 2 */ });
```

- [ ] **Step 2: Write the failing parser test**

```ts
// design: service-pages — Code
it("throws when a section belongs to no band", () => { /* sectionCount 3, bands cover 0,1 */ });
it("throws when a section belongs to two bands", () => { /* 0,1 and 1,2 */ });
it("throws when the band indexes are not 0..n-1 in order", () => { /* [1,0] */ });
it("throws when phoneAfterSectionIndex is out of range", () => { /* -2 and n */ });
it("throws when two visuals share phoneAfterSectionIndex", () => { /* both 0 */ });
it("throws when a band without sections has no visual", () => {});
it("throws when a band with sections and a visual has no visualSide", () => {});
it("throws when a band without sections carries visualSide", () => {});
it("throws when an image visual has a shape other than landscape or portrait", () => {});
```

- [ ] **Step 3: Run both and watch them fail**

Run: `pnpm exec vitest run tests/contracts/services tests/logic/services/parseServiceDetailBands.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 4: Implement the helper**

Walk the bands in order, keeping a running row counter: a band with `k` section
indexes takes `k` rows and puts its sections in column
`visualSide === "start" ? 2 : 1` and its visual in the other column spanning
those `k` rows; a band with no section indexes takes one row with `column: 0`.
Then emit the items in the phone order described in Step 1.

- [ ] **Step 5: Implement the parser**

Reuse `assertJsonRecord` from `src/contracts/shared/assertJsonRecord.ts`; do not
copy it (`jscpd`). Every check in Step 2 throws with a message naming the file
path and the band index.

- [ ] **Step 6: Run the tests**

Run: `pnpm exec vitest run tests/contracts/services tests/logic/services`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "feat(services): band model and grid placement helper"
```

---

### Task 4: One body, all four pages on bands

The visible switch. Afterwards no service component carries an `about-us-*`
class and the two body organisms are one.

All four pages migrate here, exterior included. The `zigzag` field and
`parseServiceDetailLayouts.ts` die in this task, so a page left on the old
shape would throw on load. Exterior gets a **placeholder** visual — the
existing `/media/services/exterior/decking.avif` as a landscape image in band 1
— and Task 7 replaces it with the animation and the stone photo. Every task
ends with a site that runs.

**Files:**

- Create: `src/ui/components/organisms/services/ServiceDetailBody.tsx`
- Create: `src/ui/components/molecules/services/ServiceDetailFigure.tsx`
- Delete: `src/ui/components/organisms/services/ServiceDetailClassicBody.tsx`, `ServiceDetailZigzagBody.tsx`, `src/ui/components/molecules/services/ServiceStoryVisual.tsx`
- Modify: `src/ui/components/molecules/services/ServiceDetailBlocks.tsx` (classes only)
- Modify: `src/ui/components/templates/services/ServiceDetailPageTemplate.tsx`
- Modify: `src/contracts/services/serviceDetailPage.ts` (drop `zigzag`, `storyImageSrc`, `storyImageAlt`, `storyCompare`, `stairsReveal`; add `bands`)
- Delete: `src/logic/services/parseServiceDetailLayouts.ts`
- Modify: `src/logic/services/parseServiceDetailData.ts`
- Modify: `content/services/{bathroom,interior,exterior,stairs}.json`
- Create: `content/services/stairs-reveal.json`
- Modify: `src/ui/CSS/services/detail.css`, `src/ui/CSS/site/sections.css` (delete the service rules at 464-466, 480-483, 485-555)
- Test: `tests/ui/organisms/services/ServiceDetailBody.test.tsx`

**Interfaces:**

- Consumes: `buildServiceDetailGrid`, `ServiceDetailBand`, `ServiceDetailVisual` (Task 3); `ServiceDetailEnding` (Task 2).
- Produces:

```ts
export function ServiceDetailBody(props: {
  intro: { paragraphs: string[] };
  sections: ServiceDetailSection[];
  bands: ServiceDetailBand[];
  /** The reveal organism, built by the template; an organism imports no organism. */
  revealSlot?: ReactNode;
}): ReactElement;

export function ServiceDetailFigure(props: {
  visual: ServiceDetailVisual;
  style: CSSProperties;
  revealSlot?: ReactNode;
}): ReactElement;
```

  Task 7 passes the decking reveal through the same `revealSlot`.

- [ ] **Step 1: Migrate the content**

`bathroom.json`: replace `storyCompare` with

```json
"bands": [
  { "sectionIndexes": [0, 1, 2, 3],
    "visualSide": "end",
    "visual": { "kind": "compare", "phoneAfterSectionIndex": -1, "beforeSrc": "…", "beforeAlt": "…", "afterSrc": "…", "afterAlt": "…", "sliderLabel": "…" } }
]
```

carrying the five existing `storyCompare` values across unchanged.

`interior.json`: replace `storyImageSrc` / `storyImageAlt` / `zigzag` with the
three bands from Task 3 Step 1 — `1.avif` portrait after section 1, `2.avif`
landscape after section 5, `3.avif` portrait after section 3. `1.avif` is new on
the page; write its `alt` in the voice of `content.md` (formal „Вие“, no
boasting), describing what the photo shows.

`stairs.json`: move the `stairsReveal` block out to
`content/services/stairs-reveal.json` unchanged, and leave one band behind —
`sectionIndexes` 0-4, `visualSide: "end"`, visual
`{ "kind": "reveal", "phoneAfterSectionIndex": -1, "revealRef": "stairs-reveal" }`.
A copy file never holds layer geometry; Task 7 adds the decking manifest the
same way. The resolver this task passes to `parseServiceDetailBands` calls the
parser as it stands today — `parseServiceDetailStairsReveal(raw, path, "stairs")`;
Task 5 drops the third argument.

`exterior.json`: replace `storyImageSrc` / `storyImageAlt` / `zigzag` with two
bands — `sectionIndexes` `[0]` with `visualSide: "end"` and a **placeholder**
visual `{ "kind": "image", "phoneAfterSectionIndex": -1, "shape": "landscape",
"src": "/media/services/exterior/decking.avif", "alt": …the existing
`secondStoryImageAlt`… }`, then `sectionIndexes` `[1, 2]` with
`visualSide: "start"` and the existing
`/media/services/exterior/exterior-terrace-stone.avif` as a portrait image with
`phoneAfterSectionIndex: 0`, carrying its current alt text across. Task 7
replaces both visuals. Write no new Bulgarian here: every `alt` in this step is
a string that already exists in the file.

- [ ] **Step 2: Write the failing body test**

```ts
// design: service-pages — Interior
it("renders the phone order: sections in order with each visual after its section", () => {
  const html = renderToStaticMarkup(createElement(ServiceDetailBody, interiorProps));
  expect(orderedLandmarks(html)).toEqual([
    "Работим бързо, без да прескачаме стъпки",
    "Мерим, преди да почнем",
    "[img 1.avif]",
    "Права основа",
    "Лепило от двете страни",
    "[img 3.avif]",
    "Занаят в семейството",
    "Какво получавате",
    "[img 2.avif]",
  ]);
});

// design: service-pages — Code
it("writes the desktop grid position of every child as an inline style", () => {
  // the 1.avif figure carries grid-row 1 / span 3 and grid-column 2
  // the 2.avif figure carries grid-column 1 / -1
});

it("uses no about-us class", () => {
  expect(renderToStaticMarkup(createElement(ServiceDetailBody, interiorProps)))
    .not.toContain("about-us");
});
```

`orderedLandmarks` is a helper this test file owns: it pulls the section
headings and the figure `src` values out of the markup in document order.

- [ ] **Step 3: Run it and watch it fail**

Run: `pnpm exec vitest run tests/ui/organisms/services/ServiceDetailBody.test.tsx`
Expected: FAIL, module not found.

- [ ] **Step 4: Implement `ServiceDetailFigure`**

One molecule, three branches: `image` renders `MediaImage` inside
`figure.service-detail__figure` with `data-shape={visual.shape}`; `compare`
renders the existing `BeforeAfterSlide` with two `MediaImage` children;
`reveal` renders `revealSlot` and nothing else. The molecule imports no
organism: the template builds `<StairsScrollReveal reveal={…} />` (Task 5
renames it) and hands it down as `revealSlot`.

- [ ] **Step 5: Implement `ServiceDetailBody`**

Render `div.service-detail__bands`; for each item from `buildServiceDetailGrid`,
render the section block or the visual with
`style={{ gridRow: \`\${row} / span \${rowSpan}\`, gridColumn: column === 0 ? "1 / -1" : String(column) }}`.
Rename the classes in `ServiceDetailBlocks.tsx`: `about-us-story__block` →
`service-detail__block`, `about-us-story__block--intro` →
`service-detail__block--intro`. The template renders `PageHero`, the intro,
`ServiceDetailBody`, then `ServiceDetailEnding`.

- [ ] **Step 6: Write the CSS**

In `src/ui/CSS/services/detail.css`: `.service-detail__bands` is
`display: flex; flex-direction: column` below 900px, so the DOM order wins; at
`≥900px` it becomes `display: grid; grid-template-columns: 1fr 1fr` and the
inline placement takes effect. A `figure[data-shape="portrait"]` keeps its
natural aspect; `data-shape="landscape"` centres in its band. Below 900px every
figure shows the whole image at its full height — `width: 100%; height: auto;
object-fit: contain` — never cropped; this is the bathroom compare rule from the
spec and it costs nothing to hold for all of them. About-us keeps its look:
delete only the rules the service pages used, listed in **Files**.

- [ ] **Step 7: Run the tests and the gates**

Run: `pnpm exec vitest run tests/ui tests/logic/services && pnpm run lint:style && pnpm run lint:knip`
Expected: PASS, and `knip` reports no orphan after the three deleted files.

- [ ] **Step 8: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "feat(services): one body on bands, own classes and stylesheet"
```

---

### Task 5: One reveal engine for stairs and decking

The stairs animation keeps its behaviour. The pieces lose the word "stairs" so
the decking animation reuses them instead of copying them past `jscpd`.

**Files:**

- Rename: `src/ui/hooks/services/stairsRevealMotion.ts` → `revealMotion.ts`, `StairsRevealScrollContext.tsx` → `RevealScrollContext.tsx`, `useStairsScrollReveal.ts` → `useScrollReveal.ts`
- Rename: `src/ui/components/molecules/services/StairsRevealStepLayer.tsx` → `RevealLayer.tsx`
- Rename: `src/ui/components/organisms/services/StairsScrollReveal.tsx` → `ServiceRevealAnimation.tsx`
- Rename: `src/ui/CSS/site/stairs-reveal.css` → `src/ui/CSS/services/reveal.css`
- Rename: `src/logic/services/parseServiceDetailStairsReveal.ts` → `parseServiceDetailReveal.ts`
- Modify: `src/contracts/services/serviceDetailPage.ts:88-121`
- Modify: `tests/logic/services/parseServiceDetailStairsReveal.test.ts` → `parseServiceDetailReveal.test.ts`

**Interfaces:**

- Produces:

```ts
export type ServiceDetailRevealLayer = { src: string; alt: string; x: number; y: number; width: number; height: number };
export type ServiceDetailReveal = {
  frameWidth: number; frameHeight: number;
  baseSrc: string; baseAlt: string;
  finalSrc: string; finalAlt: string;
  layers: ServiceDetailRevealLayer[];
  scrollScreens: number;
  /** Seconds for the phone autoplay run; absent means phone scrolls too. */
  phoneAutoplaySeconds?: number;
};
export function ServiceRevealAnimation(props: { reveal: ServiceDetailReveal }): ReactElement;
export function parseServiceDetailReveal(raw: unknown, path: string): ServiceDetailReveal;
export function useScrollReveal(trackRef: RefObject<HTMLElement | null>, reveal: ServiceDetailReveal): { progress: MotionValue<number>; segmentSize: number };
```

  Task 7 passes a decking `ServiceDetailReveal` to the same component.

- [ ] **Step 1: Update the parser test**

Drop the three stairs-only rules — slug must be `stairs`
(`parseServiceDetailStairsReveal.ts:75-76`), exactly 7 steps (`:101`), `src`
ending in `/step-N.avif` (`:43-48`) — and add:

```ts
// design: service-pages — Exterior
it("accepts a reveal with 36 layers", () => {});
it("throws on an empty layer list", () => {});
it("throws when phoneAutoplaySeconds is zero or negative", () => {});
```

Keep the existing geometry rules: `x` non-negative integer, `y` / `width` /
`height` positive integers, `scrollScreens` an integer 2-4.

- [ ] **Step 2: Run it and watch it fail**

Run: `pnpm exec vitest run tests/logic/services/parseServiceDetailReveal.test.ts`
Expected: FAIL.

- [ ] **Step 3: Rename and generalise**

`git mv` each file in **Files**, then rename every identifier: `step` → `layer`,
`useStairsRevealStepOpacity` → `useRevealLayerOpacity`,
`useStairsRevealStepOffsetY` → `useRevealLayerOffsetY`,
`useStairsRevealFinalOpacity` → `useRevealFinalOpacity`,
`useStairsRevealScrollContext` → `useRevealScrollContext`. The segment count
stops being the constant `8` and becomes `layers.length + 1`, so the final photo
still owns the last segment. The CSS class prefix `stairs-reveal` becomes
`service-reveal`; keep every rule, including the reduced-motion block at the old
`stairs-reveal.css:125-153`.

- [ ] **Step 4: Run the tests**

Run: `pnpm exec vitest run tests/logic tests/ui && pnpm run lint:knip`
Expected: PASS.

- [ ] **Step 5: Check the stairs page by eye**

Start the dev server, open `/services/stairs` at 1280×900 and at 390×844, and
confirm: on desktop the stairs are bare on load, they are fully laid before the
gold question, and the frame ends before it; on phone the animation comes first
and runs two screens long.
Screenshots per `docs/runbooks/` and the headless rule: a Node Playwright script
with `headless: true` in a worktree under `/home/agents/wt/`, every wait with a
timeout, a failing step screenshotted and the run stopped.

- [ ] **Step 6: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "refactor(services): one reveal engine, no stairs in the names"
```

---

### Task 6: Build the decking layers, with a clean bare floor

Local media build. The sources are gitignored; the outputs are committed.

**Files:**

- Modify: `.scratch/mockups/exterior-deck-build.py` (local, gitignored)
- Create: `public/media/services/exterior-deck/*.webp`
- Create: `content/services/exterior-deck.json`
- Create: `docs/runbooks/exterior-deck-media.md`

**Interfaces:**

- Produces: `content/services/exterior-deck.json`, a `ServiceDetailReveal`
  object (Task 5) whose `layers` are the 21 pedestals then the 15 tiles in the
  laying order the mockup fixes (`exterior-deck-build.py:77`, rows
  `p-1, p0, t-1, p1, t0, p2, t1, t2`), each cropped to its bounding box with
  `x` / `y` / `width` / `height` in pixels of the 1056×1872 frame. Task 7 reads it.

- [ ] **Step 1: Clean the bare floor**

`.artefacts/animation-services/deck/base-clean.jpg` is 1056×1872 and carries
four pieces of building debris the owner wants gone. Patch each box with
surrounding concrete (clone a nearby clean patch of the same slab, same
lighting; do not blur):

| What                | x   | y   | w  | h  |
| ------------------- | --- | --- | -- | -- |
| white plaster chunk | 267 | 928 | 44 | 46 |
| white plaster chunk | 385 | 914 | 30 | 36 |
| white speck         | 610 | 940 | 22 | 20 |
| orange brick chip   | 206 | 682 | 40 | 34 |

Keep the slab's expansion joints and the texture grain; the patch must not read
as a smooth blob — that is the fault `base.jpg` already has, and the reason
`base-clean.jpg` exists.

- [ ] **Step 2: Verify the floor is clean**

Run the detector: greyscale, median blur 9 then Gaussian 20 as the local
background, subtract, threshold 20, flood-fill components over the region
`y >= 650`.
Expected: no component of 60 pixels or more. Three components of 30-47 pixels
remain at roughly (247, 741), (637, 1315) and (96, 1490); those are aggregate in
the concrete, not debris, and stay. Then look at a 2× crop of each box above and
confirm it reads as floor.

- [ ] **Step 3: Write the layers**

Extend the builder to write, into `public/media/services/exterior-deck/`:
`base.webp` and `final.webp` (quality 80) from the cleaned `base-clean.jpg` and
`final.jpg`, and one WebP per animation layer, each cropped to its own bounding
box with alpha kept. The 21 pedestals are the single sprite from
`support-2.webp` scaled per row, as `exterior-deck-build.py:13, 90-91` already
computes; the 15 tiles come from `tile-01.webp` … `tile-15.webp`.

WebP, not AVIF: Pillow 10.2.0 here has no AVIF encoder and the repo may gain no
dependency. Every browser the site targets reads WebP.

- [ ] **Step 4: Write the manifest**

The builder writes `content/services/exterior-deck.json` with `frameWidth` 1056,
`frameHeight` 1872, `baseSrc` / `finalSrc` under
`/media/services/exterior-deck/`, `scrollScreens` 2, `phoneAutoplaySeconds` 7,
and `layers` in the laying order. `alt` is empty for every layer: they are parts
of one picture the base and final frames already describe.

- [ ] **Step 5: Check the manifest parses**

Run: `pnpm exec tsx -e "import {parseServiceDetailReveal} from './src/logic/services/parseServiceDetailReveal'; import {readFileSync} from 'node:fs'; parseServiceDetailReveal(JSON.parse(readFileSync('content/services/exterior-deck.json','utf8')), 'exterior-deck.json'); console.log('ok')"`
Expected: `ok`, and 36 layers.

- [ ] **Step 6: Write the runbook**

`docs/runbooks/exterior-deck-media.md`, in the shape of
`docs/runbooks/projects-gallery-media.md`: where the sources live, that they are
local and gitignored, the command that rebuilds the layers, and the debris boxes
from Step 1 so a rebuild does not bring the pebbles back.

- [ ] **Step 7: Commit**

```bash
git add public/media/services/exterior-deck content/services/exterior-deck.json docs/runbooks/exterior-deck-media.md
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "feat(services): decking animation layers on a cleaned bare floor"
```

---

### Task 7: The decking animation on the exterior page

**Files:**

- Modify: `src/ui/hooks/services/useScrollReveal.ts`
- Modify: `src/ui/components/organisms/services/ServiceRevealAnimation.tsx`
- Modify: `src/ui/CSS/services/reveal.css`
- Modify: `content/services/exterior.json`
- Modify: `src/logic/services/loadServiceDetailPage.ts`
- Test: `tests/ui/hooks/useScrollReveal.test.ts`

**Interfaces:**

- Consumes: `ServiceDetailReveal`, `useScrollReveal`, `ServiceRevealAnimation` (Task 5); `content/services/exterior-deck.json` (Task 6).

- [ ] **Step 1: Write the failing hook test**

```ts
// design: service-pages — Exterior
it("drives progress from scroll at 900px and wider", () => {});
it("runs progress 0 → 1 once over phoneAutoplaySeconds below 900px", () => {});
it("leaves progress at 1 when prefers-reduced-motion is reduce", () => {});
it("keeps scrolling the progress on phone when phoneAutoplaySeconds is absent", () => {});
```

Drive `matchMedia` with the stub the existing `useMatchMedia` tests use.

- [ ] **Step 2: Run it and watch it fail**

Run: `pnpm exec vitest run tests/ui/hooks/useScrollReveal.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the two sources**

`useScrollReveal` keeps `useScroll` for `≥900px`. Below 900px, when
`reveal.phoneAutoplaySeconds` is set, it returns a `useMotionValue(0)` that an
`IntersectionObserver` at threshold 0.4 starts once with
`animate(value, 1, { duration: phoneAutoplaySeconds, ease: "linear" })`, then
disconnects. Reduced motion is already CSS-only in the reveal sheet, which hides
every layer and shows the final photo; add a JS guard so the autoplay timer
never starts under `prefers-reduced-motion: reduce`, and make the sticky track
`height: auto` there, so the page keeps no empty scroll stretch.

- [ ] **Step 4: Size the frame**

In `reveal.css`, the decking frame is a 3:4 crop, half the page wide at
`≥900px`, and never taller than the viewport (`max-height: 100svh`). The track
is long enough that the animation finishes while the decking text passes and
before the natural-stone band begins: the band holds one section, so two scroll
screens is the starting value — check it by eye in Step 6 and adjust
`scrollScreens` in the manifest, not in CSS.

- [ ] **Step 5: Wire the content**

In `exterior.json`, replace the two placeholder visuals Task 4 left behind, so
the bands read:

```json
"bands": [
  { "sectionIndexes": [0], "visualSide": "end",
    "visual": { "kind": "reveal", "phoneAfterSectionIndex": -1, "revealRef": "exterior-deck" } },
  { "sectionIndexes": [1, 2], "visualSide": "start",
    "visual": { "kind": "image", "phoneAfterSectionIndex": 0, "shape": "portrait",
                "src": "/media/services/exterior/terrace-stone.avif", "alt": "…" } }
]
```

`revealRef` is resolved by the resolver `loadServiceDetailPage` passes to
`parseServiceDetailBands` (Task 3). Move the stairs block the same way in Task 4
Step 1 — `content/services/stairs-reveal.json`, `"revealRef": "stairs-reveal"` —
so there is one path, not two: a copy file never holds layer geometry.

The stone photo is `.artefacts/projects-images/20250925_131652.avif`, copied to
`public/media/services/exterior/terrace-stone.avif`. Write its `alt` in the
voice of `content.md`. The three old exterior photos leave the page; delete
their files in Task 9. The „Проекти“ reference in the exterior text stays.

- [ ] **Step 6: Check it by eye**

Dev server, `/services/exterior` at 1280×900, 390×844, and with reduced motion
forced. Confirm: desktop runs with the scroll, stays in view, finishes before
the natural-stone part; phone starts by itself and the text follows at once;
reduced motion shows only the final photo and no empty stretch; the first frame
shows a clean floor. Headless Playwright in a worktree, as in Task 5 Step 5.

- [ ] **Step 7: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "feat(services): scroll-driven decking animation on exterior"
```

---

### Task 8: The four pages on phone and desktop

**Files:**

- Create: `tests/e2e/service-pages.spec.ts`

- [ ] **Step 1: Write the e2e checks**

```ts
// design: service-pages — Task 4 of the spec
for (const slug of ["bathroom", "interior", "exterior", "stairs"]) {
  test(`${slug} never scrolls sideways at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(`/services/${slug}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
  });

  test(`${slug} ends with the three actions`, async ({ page }) => {
    // heading, then the calculator and inspection links, then the body line
  });

  test(`${slug} carries no temporary note`, async ({ page }) => {
    await expect(page.getByText("Бутони за:")).toHaveCount(0);
  });
}
```

Follow `tests/e2e/contacts-smoke.spec.ts` for the fixtures and the console-error
collector.

- [ ] **Step 2: Run them**

Run: `pnpm exec playwright test tests/e2e/service-pages.spec.ts`
Expected: PASS on all four pages.

- [ ] **Step 3: Fix what fails in the code**

A failing check is fixed in the component or the CSS, never by weakening the
check. Report in the "Failed checks" shape of `AGENTS.md`.

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/service-pages.spec.ts
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "test(services): the four pages hold their layout at 320px"
```

---

### Task 9: Delete what has no user left

**Files:**

- Delete: `public/media/services/stairs-story.avif`, `public/media/services/exterior/decking.avif`, `exterior-terrace-stone.avif`, `pasted-image.avif`
- Modify: `DESIGN-SYSTEM.md`, `ARCHITECTURE.md`, `PLAN.md`, `docs/INDEX.md`
- Modify: `docs/superpowers/plans/2026-12-14-service-pages.md` (`status: done`)

- [ ] **Step 1: Find the orphans**

Run: `pnpm run lint:knip && rg -n "stairs-story|decking\.avif|pasted-image|exterior-terrace-stone|about-us-story" src content`
Expected: no hit outside `src/ui/components/organisms/about-us/` and the
about-us rules of `sections.css`.

- [ ] **Step 2: Delete the files and the dead CSS**

Remove the four images and any rule in `sections.css` whose last user was a
service component. About-us keeps its look: open `/about-us` and compare against
the page before this plan.

- [ ] **Step 3: Update the documents**

`DESIGN-SYSTEM.md`: the `services/` organism table (`ServiceDetailBody`,
`ServiceDetailEnding`, `ServiceRevealAnimation`), the CSS import list, and the
900px breakpoint row. `ARCHITECTURE.md`: the content layout note for
`content/services/`. `PLAN.md`: mark section 3 Services done. `docs/INDEX.md`:
the new runbook.

- [ ] **Step 4: Run the full gate**

Run: `pnpm exec vitest run && pnpm run lint:knip && pnpm run lint:dup && pnpm run build`
Expected: PASS. Then commit and let the push hook run `check:push`.

- [ ] **Step 5: Commit**

```bash
git add -A
git -c user.name="Claude Code" -c user.email="noreply@anthropic.com" commit -m "chore(services): drop the files and rules with no user left"
```
