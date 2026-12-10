---
kind: standard
id: mobile-experience-technical
title: "Mobile experience — technical rules"
status: active
created: 2026-11-27
updated: 2026-11-27
owner: human
related:
  - ../guides/mobile-experience-plain-language.md
---

## Mobile experience — technical rules

Maps every plain-language rule in
[mobile-experience-plain-language.md](../guides/mobile-experience-plain-language.md)
to WCAG 2.2, Nielsen heuristics, Laws of UX, WAI-ARIA APG, Motion, Next.js 16,
and this repo’s current shell. Repo product target: **WCAG 2.2 AA**
(`DESIGN-SYSTEM.md`). Stack versions for agents follow
[agent-reference-ui-architecture.md](../guides/agent-reference-ui-architecture.md)
(Next.js 16 / React 19 / Motion).

**Calculator caveat:** only the **Summary** surface is a stable UI reference.
Other calculator controls, buttons, and layout will change — do not freeze
mobile rules against non-Summary calculator chrome.

**Authority order on conflict:** `ARCHITECTURE.md` / `DESIGN-SYSTEM.md` /
repo skills → this note → generic framework blogs.

---

## Stack and repo baseline (truth)

| Fact                                                                   | Where                                                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------------ |
| Shared shell: `SiteHeader` + `#main` + `SiteFooter`                    | `SiteShellTemplate.tsx`, `layout.tsx`                        |
| Desktop nav ≥1024px; mobile panel ≤1023px                              | `header.css`, `useMobileHeaderNav.ts`                        |
| Grids often → 1 col ≤750px                                             | `sections.css`, `hero.css`, `footer.css`                     |
| Mobile nav = edge + drawer (not classic hamburger)                     | `MobileNavDrawer.tsx` + edge gesture hooks                   |
| Skip link → `#main`                                                    | `SkipLink.tsx`                                               |
| Image tiers / AVIF                                                     | `MediaImage.tsx`, `images-and-media.md`                      |
| Motion: stairs has reduced-motion CSS path; projects Motion incomplete | `StairsScrollReveal.tsx`, projects gallery                   |
| E2E samples at 390×844                                                 | `theme-and-mobile-hydration.spec.ts`, calculator conformance |

Plain A4 / R1 already flag discoverability and Jakob gaps in the current edge
drawer. Treat those as open work, not as “already compliant.”

---

## Mapping: plain rule → standards → implementation

### A1 — Finger-reachable targets

| Layer           | Rule                                                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Plain           | Postage-stamp targets; no mystery thin hit areas                                                                                                                                                                   |
| WCAG            | **2.5.8 Target Size (Minimum)** AA: ≥24×24 CSS px, or spacing exception (24px-diameter circles must not intersect). **2.5.5 Target Size (Enhanced)** AAA: 44×44 — recommended for primary touch CTAs, not AA floor |
| UX              | **Fitts’s Law** — time ∝ distance / size; space targets; place where acquisition is easy ([lawsofux.com/fittss-law](https://lawsofux.com/fittss-law/))                                                             |
| Heuristic       | Nielsen **#3 Control**, **#5 Error prevention** (mis-taps)                                                                                                                                                         |
| Modern guidance | `form-factor-adaptation`: `@media (pointer: coarse) { --target-size: 44px }`; extend icon hit via `::after`; wrap checkbox/radio in `<label>`                                                                      |
| Repo            | Edge open control historically ~18–36px wide — **fails Fitts / risks 2.5.8**. Prefer ≥24px minimum hit box; aim ~44px for open/close and primary CTAs                                                              |

### A2 — No horizontal page scroll for normal content

| Layer           | Rule                                                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plain           | Phone width → vertical scroll only for reading                                                                                                                                        |
| WCAG            | **1.4.10 Reflow** AA: at width equivalent to **320 CSS px**, no two-dimensional scrolling except 2D-essential content (maps, some tables, diagrams)                                   |
| Also            | **1.4.4 Resize Text** AA: text to 200% without loss; avoid `font-size: Nvw` without `clamp()` caps (modern `responsive-design`)                                                       |
| Modern guidance | Do **not** hide overflow with `overflow-x: hidden` on `html`/`body` to “fix” width bugs — fix the wide child. `img, video { max-inline-size: 100% }`; `overflow-wrap` on long strings |
| Repo            | Calculator e2e asserts no horizontal overflow at 390; extend same assertion mindset to services / projects / stairs                                                                   |

### A3 — Sticky chrome vs safe areas and focus

| Layer | Rule                                                                                                                                                                        |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plain | Notch / home bar / sticky bars must not bury content or focused fields                                                                                                      |
| WCAG  | **2.4.11 Focus Not Obscured (Minimum)** AA — focused item at least partially visible                                                                                        |
| CSS   | `env(safe-area-inset-*)` with `viewport-fit=cover`; `scroll-padding-top/bottom` ≥ sticky bar + inset (`form-factor-adaptation`)                                             |
| Units | Prefer `svh` / `dvh` over classic `vh` where mobile browser chrome resizes (`responsive-design`, navigation-drawer sheet height `100svh`)                                   |
| Repo  | `--header-height: 6rem` fixed header is a large mobile tax; calculator offer bar already uses `safe-area-inset-bottom` — keep that pattern for any sticky Summary / CTA bar |

### A4 — Navigation open / close / no trap

| Layer           | Rule                                                                                                                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Plain           | Obvious open, obvious close, no lock-in, restore attention, mark current page                                                                                                                                                                                                  |
| APG             | Site nav = **`<nav>` + links** or **disclosure** (`button` + `aria-expanded` + `aria-controls`). **Do not** use `menu` / `menubar` for main site link lists ([APG disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)) |
| WCAG            | Keyboard operable; Escape closes disclosure when focus is in region (**1.4.13** related for hover/focus content); no keyboard trap (**2.1.2**); visible focus (**2.4.7**); `aria-current="page"`                                                                               |
| Heuristic       | Nielsen **#3 User control**, **#4 Consistency**, Jakob’s Law                                                                                                                                                                                                                   |
| Modern guidance | `navigation-drawer`: dismiss via swipe, backdrop, **explicit Close**, Escape; prefer modal `<dialog showModal()>` for auto inert + focus restore, or implement those manually; close control with `autofocus` on open                                                          |
| Repo today      | Escape + backdrop + `inert`/`aria-hidden` when closed; **missing** documented focus return; **`brandCloseMenu` parsed but unused**; edge strip weak vs Jakob hamburger. Theme picker `role="menu"` is OK for a menu widget — not for main nav                                  |

### A5 — Status and errors

| Layer     | Rule                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------- |
| Plain     | Know current page; form pending/success/fail in human language                                          |
| Heuristic | Nielsen **#1 Visibility of status**, **#9 Error recovery**, **#5 Prevention**                           |
| WCAG      | **3.3.1** / **3.3.3** errors; **4.1.3 Status Messages** where applicable; live regions only when needed |
| Repo      | Inquiry / calculator Summary feedback must stay plain Bulgarian in `content/*.json`                     |

### A6 — Skip link, focus, contrast

| Layer | Rule                                                                                                                                                                                                                 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plain | Skip chrome; visible focus; outdoor-readable contrast                                                                                                                                                                |
| WCAG  | Skip mechanism (**2.4.1**); **2.4.7 Focus Visible**; **2.4.11** not obscured; text contrast **4.5:1** (**1.4.3**); UI component contrast **3:1** (**1.4.11**); current-page indicator not by color alone (**1.4.1**) |
| Repo  | `SkipLink` → `#main`; `:focus-visible` ring tokens in `base.css` / `DESIGN-SYSTEM.md`; form inputs min **1rem**                                                                                                      |

### A7 — Reduced motion

| Layer               | Rule                                                                                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plain               | OS “Reduce Motion” → calm UI; never leave content at opacity 0                                                                                                                                             |
| WCAG                | **2.3.3 Animation from Interactions** AAA (related); **2.2.2 Pause, Stop, Hide** for auto-running motion >5s alongside other content; **2.3.1** flash ≤3/sec always                                        |
| Motion (motion.dev) | `MotionConfig reducedMotion="user"` disables transform/layout, keeps opacity/color; `useReducedMotion()` for bespoke swaps (parallax → static, x-slide → fade)                                             |
| CSS                 | Opt in with `@media (prefers-reduced-motion: no-preference)`; do **not** globally set `animation-duration: 0.01ms` (can worsen jank). Keep color transitions                                               |
| Repo guide          | Prefer `useReducedMotion` / `MotionConfig`; CSS already in `base.css`, `buttons.css`, `sections.css`. **Gap:** projects Motion paths without full JS reduced-motion branch; stairs has CSS static fallback |

### A8 — LCP / hero image

| Layer       | Rule                                                                                                                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plain       | First meaningful image fast; no layout jump                                                                                                                                                                                 |
| Next 16.4.5 | LCP image: `preload` on `next/image` (repo prefers this; legacy `priority` deprecated in agent reference). Accurate `sizes`; avoid assuming 100vw when the image is narrower. Keep LCP outside slow Suspense where possible |
| CWV         | Reserve space (`width`/`height` or `aspect-ratio`) to limit **CLS**; lazy non-critical                                                                                                                                      |
| Repo        | Home `Hero` `fill` + `sizes="100vw"` + preload; `MediaImage` tiers `critical` \| `near-fold` \| `masonry` \| `lazy`; ≤2 `critical` per route                                                                                |

### A9 — Minimal first viewport / few choices

| Layer                | Rule                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------- |
| Plain                | One job per section; short primary nav                                                 |
| UX                   | **Hick’s Law**, **Miller** (~5–7 chunks), Nielsen **#8 Minimalist design**             |
| Repo agent reference | Few top-level nav items; progressive disclosure; hero budget from product design rules |

---

## Recommendations mapped (R1–R7)

| ID                    | Technical hook                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **R1 Jakob**          | Familiar hamburger / logo / contact placement; edge-only open fails convention                                                   |
| **R2 Fitts+**         | Touch primary ≥44×44 CSS px goal (`pointer: coarse`); WCAG 2.5.8 is floor                                                        |
| **R3 Compact chrome** | Revisit `--header-height` on small viewports; collapse brand lockup already partially done ≤1023px                               |
| **R4 Forms**          | Visible labels; `autocomplete`; validate after interaction; sticky Summary / submit + `safe-area-inset-bottom`; `scroll-padding` |
| **R5 Motion quality** | Animate `opacity`/`transform` only; bound `layout` animations; no scroll-fight on mobile stairs without verification             |
| **R6 Tests**          | NN/g ~5 users/round; repo e2e at 390px is necessary but not sufficient                                                           |
| **R7 Field check**    | Contrast in sun; one-handed hit testing of drawer + CTAs                                                                         |

---

## Breakpoints (repo today)

Documented in `DESIGN-SYSTEM.md` (not a single CSS custom-property registry):

| Breakpoint                       | Effect                                                                |
| -------------------------------- | --------------------------------------------------------------------- |
| ≤750px                           | Single-column grids, footer stack, hero chip hidden                   |
| ≤1023px                          | Mobile header panel / drawer mode                                     |
| ≥1024px                          | Desktop inline nav                                                    |
| ≤1100px                          | Services grid 4→2                                                     |
| Contacts / calculator / projects | Additional sheets (`contacts/*.css`, `calculator.css`, `gallery.css`) |

Prefer container queries for _component_ adaptation; keep viewport / `pointer` /
`prefers-*` media queries for device and user settings
(`form-factor-adaptation`).

---

## Mobile nav checklist (implementation)

1. Visible open control ≥24×24 (prefer ~44×44 on coarse pointers).
2. Visible close control (wire `brandCloseMenu`); backdrop + Escape remain.
3. `aria-expanded` / `aria-controls` on trigger; labeled `<nav>`.
4. `aria-current="page"` on active `NavLink`.
5. Inert background while open; `overflow: hidden` on `body` OK if focus managed.
6. Focus move into panel on open; **focus return to trigger on close** (APG /
   dialog behavior).
7. No `role="menu"` on main site link list.
8. Reduced-motion: no large transform requirement to reach links.
9. First-visit peek animation must not be the only discoverability cue.

---

## Performance & Motion (mobile-weighted)

- **LCP:** one hero strategy per route; correct `sizes` on mobile widths.
- **INP:** keep drawer open/close and route transitions under perceived lag
  (Doherty ~&lt;400ms interaction feel — qualitative UX, not a WCAG number).
- **CLS:** aspect boxes for media; avoid late-injected sticky bars without
  reserved space.
- Prefer compositor-friendly animation; disable transform-heavy paths under
  reduced motion; never flash &gt;3 times/sec.

---

## Verification commands / tests

Human checklist lives in the plain-language twin. Automated anchors already in
repo:

- `tests/e2e/theme-and-mobile-hydration.spec.ts` (390×844 nav/theme)
- `tests/e2e/calculator-conformance.spec.ts` (390 + 1440, overflow)
- Design tokens / contrast via semantic tokens + `pnpm run lint:style`
- Manual: axe / keyboard pass on drawer; OS reduced-motion; 320px reflow zoom

When fixing a mobile defect, search knowledge memory (domain `UI`, page tags as
needed) and record README Incident/Trap with `kb:<id>` per memory protocol.

---

## Sources

### Primary (fetched / consulted for this note)

- [Nielsen — 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [Nielsen — Why you only need to test with 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)
- [Laws of UX](https://lawsofux.com) / [Fitts’s Law](https://lawsofux.com/fittss-law/)
- [WCAG 2.2 Understanding — Target Size Minimum (2.5.8)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [WCAG 2.2 Understanding — Reflow (1.4.10)](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [WCAG2Mobile (draft guidance)](https://www.w3.org/TR/wcag2mobile-22/)
- [WAI-ARIA APG — Disclosure Navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)
- [WCAG 2.2 Quickref](https://www.w3.org/WAI/WCAG22/quickref/)
- Context7: `/vercel/next.js/v16.4.5` (Image `preload` / `sizes` / LCP)
- Context7: `/websites/motion_dev` (`MotionConfig reducedMotion="user"`, `useReducedMotion`)
- modern-web-guidance ids: `form-factor-adaptation`, `navigation-drawer`,
  `navbar`, `motion`, `responsive-design`, `accessibility`,
  `optimize-image-priority`, `performance`,
  `prevent-page-scroll-under-modal-dialog`, `respect-os-text-scale`,
  `natural-interactions`, `content-first-noise-reduction`

### Repo

- [agent-reference-ui-architecture.md](../guides/agent-reference-ui-architecture.md)
- `DESIGN-SYSTEM.md`, `ARCHITECTURE.md`, `images-and-media.md`
- Plain twin:
  [mobile-experience-plain-language.md](../guides/mobile-experience-plain-language.md)
