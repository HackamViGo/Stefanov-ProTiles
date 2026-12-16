---
kind: standard
id: plan-2026-12-13-home
title: "Plan: home"
status: done
created: 2026-12-13
updated: 2026-12-14
owner: human
---

# Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `<home>` shows the owner's final copy, the new process steps with
icons, a larger final CTA, one projects-and-reviews section, and the site icon
set also on the calculator hub and `<about-us>`.

**Architecture:** Data in `content/` JSON → parsers and the view model in
`src/logic/home/` → `HomePageViewModel` (`src/contracts/home/homePage.ts`) →
`HomePageTemplate` → organisms. Behaviour lives in hooks under
`src/ui/hooks/home/`, pure math in `src/contracts/home/`. Icons are CSS only
(`src/ui/CSS/icons/icons.css`): a line SVG is a `currentColor` mask, a picture
is a background that swaps on `[data-theme="dark"]`.

**Tech Stack:** Next.js App Router, React, TypeScript, CSS (tokens), Vitest
(`renderToStaticMarkup`, node env), Playwright.

**Spec:** `docs/pages/home/design.md`. Rule IDs:
`SPEC.md` section 14 (`C14-1` to `C14-13`), `C3-13`. Sample reviews:
`ADR-0034`.

## Global Constraints

- Copy is verbatim from the tables in this plan: en dash `–` (U+2013) with a
  space each side, `„ “` quotes inside copy, `…` (U+2026) as one character.
  Italic only where a field is named `titleItalic`.
- Bulgarian text only in `content/**/*.json`. No Bulgarian string literal in
  `src/` (tests may hold the expected copy).
- Site copy uses the formal „Вие“ form; nothing written for the builder
  reaches the site.
- No dependency changes. `motion` (14.14.0) is not needed by this plan.
- No new file in any folder named `site/` or `shared/` (GLOSSARY "Folders
  (stop)"). Editing existing files there is fine.
- Never move or delete a file in `public/media/`; only add files.
- Imports: atom imports no component; molecule imports atoms only; organism
  never imports an organism; templates compose. UI never reads `content/`,
  `src/logic` or `process.env`.
- No raw hex/rgb or px literals in TSX; CSS uses semantic tokens
  (`--color-*`).
- Every test carries `// spec: <ID>` with an ID from `SPEC.md` section 14 or
  `C3-13`.
- Implementers do not commit. Run `pnpm run check:stop` and the named test
  files; the lead reviews and commits (`check:commit` runs in the hook).

## Review Focus

- A 360 px phone: the covers track, the reviews box and the CTA buttons
  must not widen the page (`C14-2`); grid children need `min-width: 0`.
- Production with only sample reviews: no review text in the HTML at all,
  covers full width (`C14-8`). Test in Task 4 with the deployment injected.
- Reduced motion: reviews visible at once, no transform, no shine, no
  slide-up (`C14-9`, `C14-13`). Checked by the lead in the browser.
- Dark theme: picture icons switch to `-dark.png`; line icons follow the text
  colour (`C14-11`). Checked by the lead in the browser.
- No JavaScript yet (before hydration): reviews must be visible, not stuck
  hidden; the hidden state applies only after mount (Task 5).

---

## Task 1: Hero, trust strip, process copy, final CTA (copy and JSON)

**Files:**

- Modify: `content/home/home-hero.json`, `content/home/trust-points.json`
- Modify: `src/contracts/home/homePage.ts`, `src/logic/home/parseHomeData.ts`,
  `src/logic/home/assembleHomePageViewModel.ts`
- Modify: `src/ui/components/organisms/home/Hero.tsx`, `TrustStrip.tsx`,
  `CtaBanner.tsx`; CSS in `src/ui/CSS/site/hero.css`,
  `src/ui/CSS/site/sections.css` (`.trust-point` ~:55, `.cta-panel` ~:785)
- Test: `tests/logic/home/parseHomeData.test.ts`,
  `tests/content/homeCopy.test.ts`, `tests/ui/organisms/homeSections.test.ts`

**Interfaces (produces):**

- `HomePageViewModel["hero"]`: replace `titleItalic` meaning; fields
  `titleLead` (line 1), `titleSecond` (line 2 plain), `titleItalic` (line 2
  italic), rest unchanged.
- `HomePageViewModel["trust"]["points"][n]`:
  `{ number: string; title: string; lines: [string, string] }`.
- `HomePageViewModel["finalCta"]`: drop `text`; add `titleItalic: string`.

**JSON values** (keys → exact strings):

| File / key                     | Value                                                                                                                                     |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| hero.titleLead                 | `Седем пъти мерим.`                                                                                                                       |
| hero.titleSecond               | `Лепим веднъж –`                                                                                                                          |
| hero.titleItalic               | `завинаги.`                                                                                                                               |
| hero.text                      | `Баня, под, тераса или стълбище – от керамика до естествен камък, във Варна и региона. Ние мислим за основата, Вие – за цвета на фугите.` |
| hero.primaryLabel / Href       | `Вижте услугите` / `/services`                                                                                                            |
| hero.secondaryLabel / Href     | `Вижте проектите ни` / `/projects`                                                                                                        |
| process.text                   | `Всеки обект е различен, затова започваме с разбиране: каква е основата, какви материали трябват и какво позволява мястото.`              |
| process.steps[0]               | `Оглед и консултация` / `Идваме на място, мерим и оглеждаме. Вие разказвате какво си представяте.`                                        |
| process.steps[1]               | `Подготовка и планиране` / `Предлагаме Ви какви материали да вземете и в какъв ред да вървят нужните стъпки.`                             |
| process.steps[2]               | `Професионално изпълнение` / `Всякакви видове и формати, с правилното лепило за всяка плочка. Бързо, където може, бавно, където трябва.`  |
| process.steps[3]               | `Финален контрол` / `Оглеждаме всичко заедно. Ако сте доволни, ние си тръгваме, а Вие – ако решите – оставяте отзив.`                     |
| finalCta.title                 | `Имате идея и желание, но не знаете дали е моментът и`                                                                                    |
| finalCta.titleItalic           | `колко ще струва?`                                                                                                                        |
| finalCta.primaryLabel / Href   | `Изчислете сега` / `/calculator`                                                                                                          |
| finalCta.secondaryLabel / Href | `Свържете се с нас` / `/contacts`                                                                                                         |
| finalCta (remove)              | `text`                                                                                                                                    |
| trust points[0]                | title `10+ години опит`; lines `Под всяка плочка има история.`, `Ние сме прочели повечето.`                                               |
| trust points[1]                | title `Опит и практика в Германия`; lines `Казват, че лошите навици остават.`, `Нашият – вече не можем на око.`                           |
| trust points[2]                | title `Прецизност в детайла`; lines `Звучи като реклама за Вас.`, `Просто „лоши“ навици за нас.`                                          |

Unchanged: hero `label`, `chip`, `photo*`; process `label`, `title`,
`photo*`, `moreHref`, `moreLabel` (`Повече за нас ↗`); finalCta `label`.
Trust points use key `lines` (array of exactly 2 non-empty strings) instead
of `text`.

- [ ] **Step 1: Write the failing tests**
  - `tests/content/homeCopy.test.ts` (`// spec: C14-12`): call
    `loadHomePage()` and assert every value in the table above with
    `toBe`/`toEqual`, plus `finalCta` has no `text` key.
  - `tests/logic/home/parseHomeData.test.ts` (`// spec: C14-4`):
    `parseTrustData` throws when `lines` has 1 or 3 entries or an empty
    string; returns points in JSON order.
  - `tests/ui/organisms/homeSections.test.ts`: `Hero` markup contains
    `Лепим веднъж –` outside `<em>` and exactly `<em>завинаги.</em>`
    (`// spec: C14-3`); `TrustStrip` renders `01`,`02`,`03` in order and two
    line elements per point (`// spec: C14-4`); `CtaBanner` renders
    `<em>колко ще струва?</em>` inside the `h2` and no `<p>` in the heading
    block (`// spec: C14-7`).
- [ ] **Step 2:** `pnpm exec vitest run tests/content/homeCopy.test.ts tests/logic/home/parseHomeData.test.ts tests/ui/organisms/homeSections.test.ts` → FAIL.
- [ ] **Step 3: Implement.** Parser fields: `HERO_FIELDS` adds `titleSecond`;
      `CTA_FIELDS` drops `text`, adds `titleItalic`; trust point parser reads
      `title` and `lines`. `Hero`: `{titleLead}<br />{titleSecond}{" "}<em>{titleItalic}</em>`.
      `TrustStrip`: two `<span className="trust-point__line">` (block) in the
      `<p>`. `CtaBanner`: `<h2>{title} <em>{titleItalic}</em></h2>`, no `<p>`;
      CSS: `.cta-panel h2 em` gold (existing accent token, as `.hero h1 em`);
      the actions become a grid of two equal columns, `min-height` 3.5rem each,
      max width ~35rem, one column at 750 px and below. Hero CSS: only `em` is italic
      (remove italic from line 2 if set on a wrapper).
- [ ] **Step 4:** rerun Step 2 → PASS; `pnpm run check:stop` → PASS.

## Task 2: Service card texts

Owner, 2026-12-13 (after the spec): `<home>` and `<services>` show only the
new text; the old `summary` texts are removed. No `teaser` field, no code
change.

**Files:** Modify `content/services/services.json`. Test:
`tests/content/homeCopy.test.ts`.

**JSON:** `lead` → `Изберете откъде да започнем. Останалото го мислим ние.`
Each item's `summary` becomes:

| id       | summary                                                |
| -------- | ------------------------------------------------------ |
| bathroom | `Плочките са последното, което ще видите. Първо идва…` |
| interior | `Бързо, без изненади и без компромис. Дори когато…`    |
| exterior | `Студът разлепва плочките на терасата. Освен ако…`     |
| stairs   | `По стълбите се познава майсторът, защото…`            |

- [ ] **Step 1: Failing tests:** `homeCopy.test.ts` asserts the lead and
      the four texts from `loadHomePage()` (`// spec: C14-12`) and the same four
      from `loadServicesPage()` (`// spec: C14-5`).
- [ ] **Step 2:** run → FAIL. **Step 3:** edit the JSON. **Step 4:** PASS;
      `pnpm run check:stop` PASS.

## Task 3: Projects and reviews section (Data, Logic, UI)

**Files:**

- Modify: `content/home/testimonials.json`, `content/projects/projects.json`
- Create: `src/logic/home/selectVisibleReviews.ts`
- Modify: `src/logic/home/parseHomeData.ts`, `loadHomePage.ts`,
  `assembleHomePageViewModel.ts`, `src/logic/site/mapCatalogItems.ts`
  (`mapProjectItems` drops `tall`), `src/contracts/home/homePage.ts`
- Create: `src/contracts/home/projectCovers.ts`
- Create: `src/ui/hooks/home/useProjectCovers.ts`,
  `src/ui/hooks/home/useRevealOnce.ts`
- Create: `src/ui/components/molecules/home/ProjectCovers.tsx`,
  `src/ui/components/molecules/home/ReviewStack.tsx`
- Create: `src/ui/components/organisms/home/ProjectsReviews.tsx`
- Delete: `src/ui/components/organisms/home/ProjectGallery.tsx`,
  `Testimonials.tsx` (code, not media)
- Modify: `src/ui/components/templates/home/HomePageTemplate.tsx`
- Create: `src/ui/CSS/home/projects-reviews.css`, import it in
  `src/ui/CSS/globals.css` after `./site/sections.css`
- Test: `tests/logic/home/selectVisibleReviews.test.ts`,
  `tests/contracts/home/projectCovers.test.ts`,
  `tests/ui/organisms/projectsReviews.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**

- `type Deployment = "development" | "preview" | "production"`;
  `readDeployment(env: { NODE_ENV?: string; VERCEL_ENV?: string }): Deployment`
  — `development` iff `NODE_ENV === "development"`, else `preview` iff
  `VERCEL_ENV === "preview"`, else `production` (fails closed, `ADR-0034`).
- `selectVisibleReviews(items: Review[], deployment: Deployment): Review[]`
  where `Review = { quote: string; source: string; sample: boolean }`; drops
  `sample` items in `production`. `loadHomePage()` passes
  `readDeployment(process.env)`.
- `parseTestimonialsData` reads `sectionLabel` and items
  `{ quote, source, sample: boolean }` (`sample` required boolean); `title`
  is gone.
- `parseProjectsData` also reads `previousLabel`, `nextLabel`.
- `HomePageViewModel["projects"]`:
  `{ label; title; empty; previousLabel; nextLabel; items: { href; number; title; text; photoSrc; photoAlt }[] }`.
- `HomePageViewModel["reviews"]`:
  `{ label: string; items: { quote: string; source: string }[] }`
  (replaces `testimonials`; `sample` does not reach the UI).
- `src/contracts/home/projectCovers.ts`:
  `wrapCoverIndex(index: number, count: number): number` (wraps both ways,
  `count` ≥ 1) and
  `coverIndexFromScroll(scrollLeft: number, slideWidth: number, count: number): number`
  (rounded, clamped to `0..count-1`, `0` when `slideWidth` ≤ 0).
- `useProjectCovers(count: number)` →
  `{ trackRef: RefObject<HTMLDivElement | null>; current: number; showPrevious(): void; showNext(): void }`;
  reads the scroll position on `scroll`, scrolls with `scrollTo({ left })`
  to `wrapCoverIndex(current ± 1)`. Smooth scroll comes from CSS
  (`scroll-behavior: smooth`, `auto` under reduced motion).
- `useRevealOnce<T extends Element>()` →
  `{ ref: RefObject<T | null>; state: "idle" | "armed" | "in" | "done" }`.
  Server and first render: `idle` (all visible). After mount: if
  `matchMedia("(prefers-reduced-motion: reduce)")` matches, stay `idle`;
  else `armed`, observe with `IntersectionObserver` (threshold 0.3); on the
  first intersection `in` and disconnect; 2400 ms later `done`. Clean up the
  observer and timer on unmount. No auto-scroll anywhere.
- `ProjectsReviews(props: { projects: HomePageViewModel["projects"]; reviews: HomePageViewModel["reviews"] })`
  renders one `<section aria-labelledby="projects-heading">` with
  `SectionHeading` (`projects.label`, `projects.title`), then a
  `.projects-reviews` grid: `ProjectCovers`, then `ReviewStack` only when
  `reviews.items.length > 0`; with none it adds `.projects-reviews--solo`.
  Empty covers list → `Panel` with `projects.empty`.
- `ProjectCovers`: track of `Link` slides (`next/image` fill, caption title +
  text), two arrow `button`s with `aria-label` from `previousLabel` /
  `nextLabel`, decorative dots (`aria-hidden`) marking `current`.
- `ReviewStack`: `<div role="region" tabIndex={0} aria-label={label} data-reveal={state}>`
  of `<article>`s (quote `<p>`, source `<small>`), no heading.

**JSON:**

`testimonials.json`: `{ "sectionLabel": "Отзиви", "items": [...] }`, six
items, each `"sample": true`, quote
`Примерен отзив N. Тук ще стои какво казва клиентът за своя обект.` and
source `ПРИМЕР · Име на клиент · <обект>, Варна` with `<обект>` = баня, хол,
тераса, стълбище, баня, кухня for N = 1..6. Remove `title`.

`projects.json`: keep `sectionLabel`, `title`, `emptyMessage`; add
`"previousLabel": "Предишен проект"`, `"nextLabel": "Следващ проект"`;
items (remove every `tall`):

| id          | photoSrc                          | title       | summary                                    | photoAlt                                                                        |
| ----------- | --------------------------------- | ----------- | ------------------------------------------ | ------------------------------------------------------------------------------- |
| bathroom    | `/media/banya.jpeg`               | `Баня`      | `Душ зона в топъл бежов камък.`            | `Баня с бежови плочки, стъклена душ преграда и ниша за козметика.`              |
| interior    | `/media/interior.avif`            | `Интериор`  | `Светъл под с мраморен ефект в целия хол.` | `Хол с подови плочки със светъл мраморен ефект, камина и сив диван.`            |
| exterior    | `/media/exterior.jpeg`            | `Екстериор` | `Тераса и стена от естествен камък.`       | `Тераса с настилка и стена от естествен камък и каменна пътека през градината.` |
| living-room | `/media/project-detail-edge.jpeg` | `Хол`       | `Топли тонове и светъл под.`               | `Хол в топли тонове с бежов диван, осветени рафтове и светъл под.`              |

All `href` stay `/projects`.

**CSS** (`projects-reviews.css`, tokens only): desktop grid
`minmax(0,1.5fr) minmax(0,1fr)`, gap 1.5rem, covers and reviews box the same
height (`28.75rem`); `--solo` → one column. Track: flex, `overflow-x: auto`,
`scroll-snap-type: x mandatory`, hidden scrollbar, slides `flex: 0 0 100%`.
Arrows round 3rem, vertically centred, hidden at 750 px and below. Reviews box:
`overflow-y: auto` in `idle` and `done`, `hidden` in `armed` and `in`;
articles a third of the box height each. `[data-reveal="armed"]` hides the
first three articles (`opacity: 0; transform: translateY(100%)` of the box);
`[data-reveal="in"]` returns them with `transition: transform .9s, opacity .5s`
and delays 0 / .7s / 1.4s. At 750 px and below: one column, covers `20rem`, reviews
box `26.25rem`. `@media (prefers-reduced-motion: reduce)`: no transition, no
transform, opacity 1, `scroll-behavior: auto`. Every grid child
`min-width: 0`.

- [ ] **Step 1: Failing tests**
  - `selectVisibleReviews.test.ts` (`// spec: C14-8`): `readDeployment`
    table (`{NODE_ENV:"development"}` → development;
    `{NODE_ENV:"production",VERCEL_ENV:"preview"}` → preview;
    `{NODE_ENV:"production",VERCEL_ENV:"production"}`, `{NODE_ENV:"production"}`,
    `{}` → production); samples kept in development and preview, dropped in
    production; a `sample:false` review kept everywhere.
    `parseTestimonialsData` throws when `sample` is missing or not boolean.
  - `projectCovers.test.ts` (`// spec: C14-10`): `wrapCoverIndex(-1,4)===3`,
    `wrapCoverIndex(4,4)===0`, `wrapCoverIndex(2,4)===2`;
    `coverIndexFromScroll(610,300,4)===2`, `(5000,300,4)===3`,
    `(-10,300,4)===0`, `(100,0,4)===0`.
  - `projectsReviews.test.ts`: with reviews → markup has `ProjectCovers`
    before the review region and no `--solo` (`// spec: C14-1`); with
    `reviews.items` empty → `projects-reviews--solo`, no `role="region"`, no
    `Примерен` text (`// spec: C14-8`); arrows carry the two labels
    (`// spec: C14-10`); the review region holds no heading element
    (`// spec: C14-8`); initial `data-reveal="idle"` (`// spec: C14-9`).
  - `homeCopy.test.ts`: add the projects table values (`// spec: C14-12`).
  - `tests/e2e/home.spec.ts`: at 360×800 and 1280×800, `page.goto("/")`,
    `document.documentElement.scrollWidth - innerWidth <= 0`
    (`// spec: C14-2`); the `main` sections appear in the order hero, trust
    strip, services, process, final CTA, projects (`// spec: C14-1`),
    located by the section ids/classes the organisms render.
- [ ] **Step 2:** run the unit files → FAIL.
- [ ] **Step 3:** implement Logic and contracts; then hooks, molecules,
      organism, template (`<CtaBanner …/>` then `<ProjectsReviews projects={…} reviews={…} />`),
      CSS; delete the two old organisms.
- [ ] **Step 4:** unit tests PASS; `pnpm run check:stop` PASS;
      `pnpm run build` PASS; `pnpm exec playwright test tests/e2e/home.spec.ts`
      PASS.

## Task 4: Icons (process steps, calculator hub, about-us)

**Files:**

- Create (copy, do not edit): from
  `/home/agents/audit-clone/.scratch/mockups/icons/svg/` the files
  `step-inspection.svg`, `step-planning.svg`, `step-final.svg`,
  `calc-bathroom.svg`, `calc-interior.svg`, `calc-exterior.svg`,
  `about-schedule.svg`, `about-substrate.svg` → `public/media/icons/`; from
  `.../icons/crops/` `tile-cutter.png`, `tile-cutter-dark.png`,
  `stairs.png`, `stairs-dark.png`, `silicone.png`, `silicone-dark.png` →
  `public/media/icons/`.
- Create: `src/ui/CSS/icons/icons.css` (import in `globals.css` after
  `./tokens.css`)
- Modify: `content/home/home-hero.json` (process: `stepLabel`, step `icon`),
  `src/contracts/home/homePage.ts`, `src/logic/home/parseHomeData.ts`,
  `assembleHomePageViewModel.ts`,
  `src/ui/components/organisms/home/ProcessSection.tsx`, `.steps` CSS in
  `src/ui/CSS/site/sections.css`
- Modify: `src/ui/components/atoms/BranchIcon.tsx`,
  `src/ui/components/molecules/BranchPick.tsx`,
  `src/ui/components/organisms/calculator/BranchPicker.tsx`,
  `src/ui/components/atoms/AboutUsStandardIcon.tsx`, and the calculator /
  about-us CSS that sizes those icons
- Test: `tests/ui/atoms/calculatorV2Atoms.test.ts`,
  `tests/ui/molecules/calculatorV2Molecules.test.ts`,
  `tests/ui/organisms/calculator/branchPicker.test.ts` (update),
  `tests/ui/organisms/homeSections.test.ts`,
  `tests/logic/home/parseHomeData.test.ts` (extend)

**Interfaces:**

- `src/contracts/home/homePage.ts`: `export const PROCESS_STEP_ICONS =
["step-inspection","step-planning","step-execution","step-final"] as const;
export type ProcessStepIcon = (typeof PROCESS_STEP_ICONS)[number];`
  Process steps in the view model:
  `{ number: string; label: string; icon: ProcessStepIcon; title: string; text: string }`.
- JSON `process.stepLabel`: `Стъпка`; steps get `"icon"` in the order of the
  constant. Logic builds `label` = `` `${stepLabel} ${index + 1}` ``;
  unknown icon → throw naming the path and the allowed values.
- CSS contract: `<span class="site-icon site-icon--<place>" aria-hidden="true">`.
  `.site-icon` is an inline-block square (`1em` default, sized by the host).
  Line places (`step-inspection`, `step-planning`, `step-final`,
  `calc-bathroom`, `calc-interior`, `calc-exterior`, `about-schedule`,
  `about-substrate`): `background-color: currentColor` and
  `mask: url("/media/icons/<place>.svg") center / contain no-repeat`.
  Picture places: `step-execution` → `tile-cutter`, `calc-stairs` →
  `stairs`, `about-silicone` → `silicone`:
  `background: url("/media/icons/<pic>.png") center / contain no-repeat`, and
  under `[data-theme="dark"]` the `-dark.png` file.
- `BranchIcon(props: { icon: "calc-bathroom" | "calc-interior" | "calc-exterior" | "calc-stairs" })`
  renders the span with `calculator-category__icon` too. `BranchPick` takes
  `icon` instead of `iconSrc`/`iconFallbackVariant`/`useIconFallback`.
  `BranchPicker` maps branch id → icon (`staircase` → `calc-stairs`).
  Remove the now unused CSS fallback variant classes only if nothing else
  uses them.
- `AboutUsStandardIcon` keeps its props and renders the span for
  `about-${icon}` (no `next/image`, no inline SVG).
- `ProcessSection` step: icon span, `<span className="steps__label">`, then
  title and text. A decorative `<svg aria-hidden="true" class="steps__path">`
  behind the list draws one dashed (`stroke-dasharray`), slightly winding
  path from the first step to the last (`preserveAspectRatio="none"`,
  `vector-effect: non-scaling-stroke`, stroke = accent token); vertical on
  mobile.

- [ ] **Step 1: Failing tests** — `homeSections.test.ts`
      (`// spec: C14-6`): every step renders `site-icon--step-*` in order and the
      labels `Стъпка 1`..`Стъпка 4`; the path `svg` is `aria-hidden`.
      `parseHomeData.test.ts` (`// spec: C14-6`): unknown icon throws. Update the
      `C3-13` tests to assert `site-icon--calc-bathroom` (and `calc-stairs` for
      the staircase tile) instead of `bathtub.png`; update the `C6-1` BranchIcon
      tests to the new props. Add `stepLabel` to `homeCopy.test.ts`.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3:** copy files, implement.
- [ ] **Step 4:** tests PASS; `pnpm run check:stop` PASS; `pnpm run build`
      PASS.

## Task 5: Animations (CSS only)

**Files:** Modify `src/ui/CSS/site/hero.css`, `src/ui/CSS/site/buttons.css`,
`src/ui/CSS/site/sections.css`, `src/ui/CSS/home/projects-reviews.css`.

**Decisions:**

- Heading slide-up: home `h2` in `.section`, `.trust-strip`,
  `.section--dark`, `.cta-panel` and the hero `h1` (on load). Section `h2`s
  use a scroll-driven animation inside
  `@supports (animation-timeline: view())`: `translateY(1.5rem)` + opacity
  0 → 0/1 over `animation-range: entry 0% entry 60%`. Browsers without
  support show the heading still. Hero `h1`: a 0.6 s keyframe on load.
- Gold underline: the italic accents (`.hero h1 em`, `.cta-panel h2 em`) get
  a gold line drawn left to right (`background-size` 0 → 100% on a
  `linear-gradient` underline), on load for the hero, scroll-driven for the
  CTA with the same `@supports` guard.
- Button shine: CTA buttons (the `isCta` class of `Button`) get a light band
  that sweeps once on hover/focus-visible (pseudo-element, `transform`
  only).
- Under `prefers-reduced-motion: reduce`: no animation, no transition,
  headings and underlines in their final state.

- [ ] **Step 1:** implement; `pnpm run lint:style` PASS;
      `pnpm run check:stop` PASS.
- [ ] **Step 2:** lead checks in the browser (normal and reduced motion).

## Task 6 (lead): docs, review, verification, push

- `DESIGN-SYSTEM.md`: home organisms (`ProjectsReviews` replaces
  `ProjectGallery`, `Testimonials`), molecules `home/ProjectCovers`,
  `home/ReviewStack`, hooks `useProjectCovers`, `useRevealOnce`, icon CSS
  contract.
- `content/README.md` home table; `PLAN.md` "2. Home" lines done.
- Final branch review (Opus); browser check at 360 px and 1280 px, light and
  dark, reduced motion; `check:push` via the push hook; push `dev`.
