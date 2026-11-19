---
kind: standard
id: agent-reference-ui-architecture
title: "Agent reference — UI architecture, UX, cache, and stack"
status: active
created: 2026-11-19
updated: 2026-11-19
owner: human
applies_to: ["src/ui/**", "src/app/**", "src/logic/**", "public/media/**"]
related:
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - images-and-media.md
---

## Agent reference — UI architecture, UX, cache, and stack

Single briefing for agents and humans. **Authoritative repo rules** supersede
generic framework blogs when they conflict. **Product code and this doc are
English**; Bulgarian copy lives only in `content/*.json`.

Research sources: [Next.js docs](https://nextjs.org/docs) (Context7
`/vercel/next.js` v16.4.5), [React docs](https://react.dev) (Context7
`/reactjs/react.dev`), [Motion for React](https://motion.dev/docs/react)
(Context7 `/websites/motion_dev_react`), [Atomic Design](https://atomicdesign.bradfrost.com),
[WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/), NN/g heuristics, [Laws of UX](https://lawsofux.com),
[WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/), plus repo `ARCHITECTURE.md`,
`DESIGN-SYSTEM.md`, `TREE.md`, ADR-0003/0004/0005, and the
**nextjs-media-loading** skill (4-tier `MediaImage` loading).

---

## 1. Columns and the page seam

| Column        | Location              | May do                                   | Must not                      |
| ------------- | --------------------- | ---------------------------------------- | ----------------------------- |
| **Data**      | `content/`            | Copy, numbers, URLs                      | Logic                         |
| **Logic**     | `src/logic/`          | Read JSON, validate, loaders, API domain | React, import UI              |
| **Contracts** | `src/contracts/`      | View-model types, pure helpers           | I/O, UI, logic imports        |
| **UI**        | `src/app/`, `src/ui/` | Render, client hooks, CSS                | Import logic; read `content/` |

**Page** (`src/app/<slug>/page.tsx`): call **one** `load*Page()` → pass result to
**one** `*PageTemplate`. Nothing else.

**Shell:** `layout.tsx` → `loadSiteChrome()` + `SiteShellTemplate` (header/footer
**outside** `#main`). Route templates render **inside** `main` only.

---

## 2. Atomic Design — what each level means here

Brad Frost: **atoms → molecules → organisms → templates → pages**. In this repo,
**page** is the App Router file, not a component under `components/`.

Import direction (enforced by dependency-cruiser + ESLint):

```text
page → template → organism → molecule → atom
```

Lower levels **never** import higher levels. UI imports **contracts only**, not
`src/logic/`.

### 2.1 Decision tree (where does new UI go?)

1. **One HTML element, no site copy, no other components** → `atoms/`
2. **2–4 atoms, one small job** → `molecules/` (or `molecules/<slug>/` if one
   route owns it)
3. **Self-contained block** (section, header, form workspace); hooks OK →
   `organisms/{site|shared|<slug>}/`
4. **Arranges organisms for a route; no real copy; no state** → `templates/<slug>/`
5. **Wire data to template** → `app/<slug>/page.tsx` only

### 2.2 Atoms (this repo)

| Concept        | Not “card”        | Examples                                                |
| -------------- | ----------------- | ------------------------------------------------------- |
| **Button**     | Not a CTA section | `Button.tsx` — `.button` variants in `site/buttons.css` |
| **Badge**      | Not a tag cloud   | `Badge.tsx` — calculator status labels only             |
| **Container**  | Not a page layout | Width wrapper → `.container`                            |
| **NavLink**    | Not the whole nav | Single link; `aria-current="page"`                      |
| **Panel**      | Not a modal       | Generic surfaced box                                    |
| **MediaImage** | Not a gallery     | AVIF wrapper; `unoptimized`; `tier` prop                |

**Atoms:** props in, markup out. No Bulgarian strings. No `fs` / env. Max **60**
lines, complexity **10**. No barrel `index.ts`.

There is **no generic Card atom**. “Cards” in the product are **molecules**
(`ServiceCard`, calculator option cards) or **organism sections** built from
molecules + `sections.css`.

### 2.3 Molecules

Compose **atoms only** (exception: calculator subtree rules in ADR-0001). Copy
from **props**, never literals.

Examples: `SectionHeading`, `BrandLockup`, `ThemeMenu`, `ServiceCard`,
`EmptyState`, `PriceCatalogSection`.

**Trap:** molecules must **not** import from another molecule subfolder
(`molecules-no-cross-folder`). Shared behaviour → extract to `atoms/`, `hooks/`,
or `logic/` + contracts — **not** copy-paste a second molecule.

Caps: **100** lines ( **200** under `molecules/calculator/` ).

### 2.4 Organisms

Full sections: `SiteHeader`, `Hero` (home only), `PageHero` (inner routes),
`ServicesGrid`, `ProjectGallery`, `InquiryForm`, `CalculatorWorkspace`.

**Folder rule:** by **which routes render the block**, not where JSON lives:

| Folder              | Use                                                   |
| ------------------- | ----------------------------------------------------- |
| `organisms/site/`   | Every public route (header, footer)                   |
| `organisms/shared/` | Two or more routes, not all (`PageHero`, `CtaBanner`) |
| `organisms/<slug>/` | Exactly one top-level slug (e.g. `home/Hero.tsx`)     |

Client state → `src/ui/hooks/`, not bloated organisms. No `…PageBody` names.
Caps: **160** lines ( **130** calculator ).

### 2.5 Templates

One `*PageTemplate` per marketing slug. Arrange organisms; **no business rules**,
no `load*`, no Bulgarian. Cap **80** lines.

### 2.6 “Template” vs Next.js layout

| Term                  | Meaning                                            |
| --------------------- | -------------------------------------------------- |
| **Template** (Atomic) | `src/ui/components/templates/*` — page composition |
| **`layout.tsx`**      | App shell, fonts, theme boot, `SiteShellTemplate`  |
| **Brad Frost page**   | `app/**/page.tsx` — the seam to Logic              |

---

## 3. Avoiding duplicated “shit code”

### 3.1 One source per concern

| Concern              | One place                   | UI reads via                                           |
| -------------------- | --------------------------- | ------------------------------------------------------ |
| Copy / URLs          | `content/<slug>/*.json`     | Loader → view model props                              |
| Types                | `src/contracts/`            | Import in components                                   |
| Parsing / validation | `src/logic/`                | Never duplicated in UI                                 |
| Pricing catalog      | `logic/shared/`             | Calculator + price-list loaders                        |
| Gallery card map     | `ServiceCardsGrid` molecule | Reuse, don’t clone `.map()` in organisms (jscpd traps) |

### 3.2 When two components look alike

1. **Same markup, same job, second use** → parameterize **one** molecule
   (variants via props, not a new file).
2. **Same algorithm** → `logic/shared/` or `contracts/shared/` pure helper.
3. **Same CSS** → shared selector group in `site/*.css` (token README
   Incident lines).
4. **Third use** before a “universal” atom with >5 props (architecture rule).

### 3.3 Forbidden patterns

- Barrel `index.ts` re-exports
- UI importing `src/logic` (including types)
- Cross-molecule folder imports
- Bulgarian in `.tsx`
- New route without `page` + template + loader + `content/<slug>/` (ADR-0002)
- Per-calculator-branch UI folders (shared stack; branch data in JSON only)

### 3.4 Gates that catch clones

`pnpm run cruise`, ESLint size/complexity, jscpd thresholds in
`docs/standards/eslint-size-limits.md`, `check:template-routes`.

---

## 4. Design tokens — no colour sprawl

**Tiers** (`src/ui/CSS/tokens/`):

1. **Primitives** — raw palette, radii, fonts (`primitives.css`)
2. **Semantic** — `--color-*`, `--gradient-*` per theme (`themes.css`, `[data-theme]`)
3. **Site CSS** — layout/component rules consume **semantic only**

**Rules:**

- Change **one semantic token** in `themes.css`; do not add near-duplicate tokens
  for the same role (no “accent-2”, “accent-3” unless a real new UX role exists).
- Never hex or `--primitive-*` in `src/ui/CSS/site/*.css` or TSX.
- Run `pnpm run audit:design-tokens` after token edits.

Target: **WCAG 2.2 AA** via semantic pairs (contrast checked in themes, not per
component).

---

## 5. React 19 + Next.js 16.4 (verified topics)

### 5.1 Server vs Client Components

- **Default:** Server Components in `app/` and templates (no `"use client"`
  unless needed).
- **Client:** interactivity, `useState`, `useEffect`, browser APIs, Motion,
  pathname — mark `"use client"`.
- **Composition:** pass Server output as `children` into Client shells (React
  docs pattern).
- **Do not** fetch marketing JSON in Client; loaders already ran on the server.

### 5.2 Caching — repo-specific (wins over generic Next advice)

**ADR-0005:** per-request CSP **nonce** → public **HTML is dynamic**; edge HTML
cache is intentionally sacrificed.

| Cache aggressively                           | Do not cache as static HTML          |
| -------------------------------------------- | ------------------------------------ |
| `/_next/static/*` (hashed JS/CSS)            | Marketing `page.tsx` HTML with nonce |
| `next/font` output                           | Full-document SSG assumption         |
| `public/media/**/*.avif`                     |                                      |
| Repeat-visit browser cache for static assets |                                      |

**Not used today:** `fetch` Data Cache (no CMS fetch), `unstable_cache`,
`use cache` / `cacheComponents` in `next.config.ts`.

**Next 16 docs (Context7 v16.4.5)** describe optional **`cacheComponents`**,
**`partialPrefetching`**, **`use cache`** for future partial static shells. Adopting
them requires an explicit ADR and likely a **split layout**: static shell +
dynamic nonce island — not a silent config flip.

**Dedup at request time:** colocate data functions in Logic; use `React.cache()`
only if introduced deliberately in loaders (Next fetching guide pattern).

**Prefetch:** `NavLink` / `next/link` — App Router prefetch; proxy matcher skips
nonce work on `next-router-prefetch` (ADR-0005).

### 5.3 Images (nextjs-media-loading + ADR-0004)

- Pre-optimized **AVIF** under `public/media/<slug>/` or `shared/`.
- **`MediaImage`** with `unoptimized`, real `width`/`height`, **`tier`**:
  `critical` | `near-fold` | `masonry` | `lazy`.
- Next 16: prefer **`preload`** for LCP (`priority` on Image is deprecated).
- **≤2 `critical`** per route; masonry uses IntersectionObserver **before**
  Motion entrance (skill).
- Lightbox full-size: load on intent, not at page load.

See [images-and-media.md](images-and-media.md) and ADR-0004.

---

## 6. Motion (motion.dev React)

- Prefer **`useReducedMotion`** / **`MotionConfig reducedMotion="user"`** —
  disable transform-heavy motion; keep opacity/color where safe.
- **`prefers-reduced-motion`** also in `site/base.css`, `buttons.css`,
  `sections.css` (no hover lift).
- **Layout animations** (`layout` prop) are expensive — use on bounded subtrees
  (e.g. projects gallery), not on global chrome.
- Do not fight CSP: `style-src 'unsafe-inline'` is accepted for Motion/React
  inline styles (ADR-0005 / SECURITY.md) — still minimize gratuitous motion.

---

## 7. UX laws, heuristics, accessibility

### 7.1 Nielsen’s 10 heuristics (NN/g)

Visibility of status; match real world; user control; consistency; error
prevention; recognition over recall; flexibility; minimalist design; error
recovery; help. Use for **expert review**; they do not replace user tests and do
not subsume full accessibility.

Source: [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

### 7.2 Laws of UX (marketing site)

| Law         | Practice                                                                   |
| ----------- | -------------------------------------------------------------------------- |
| **Fitts**   | Large tap targets — mobile nav, CTAs (~44px goal; WCAG 2.5.8 minimum 24px) |
| **Hick**    | Few top-level nav items; progressive disclosure                            |
| **Miller**  | ~5–7 primary nav chunks                                                    |
| **Jakob**   | Familiar header / hamburger / footer patterns                              |
| **Doherty** | Snappy drawer and route changes; avoid sluggish overlays                   |

Sources: [lawsofux.com](https://lawsofux.com)

### 7.3 WCAG 2.2 AA (nav-focused)

Keyboard operable nav; no trap in mobile drawer (Escape, focus return); skip link
to `#main`; `aria-current="page"`; visible focus; contrast 4.5:1 text; 3:1 UI
components; target size (2.5.8). Repo target stated in `DESIGN-SYSTEM.md`.

### 7.4 WAI-ARIA APG — site navigation

**Do not** use `menu` / `menubar` for main nav link lists. Use **`<nav>`** +
links, or **disclosure** (`button` + `aria-expanded` + `aria-controls`). Mobile
drawer is a disclosure pattern, not a menu widget.

Sources: [Disclosure Navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/),
[Landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/navigation.html)

### 7.5 Usability testing

**~5 users per round** (NN/g) for task-based scenarios: find services, price
list, contact, submit inquiry. Complement with heuristic pass on nav after fixes.

Source: [Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)

---

## 8. Hooks map

`src/ui/hooks/{site|shared|<slug>|calculator|contacts|projects}/`

- **site/** — theme, mobile header breakpoint, nav dismiss, CSP-sensitive boot script
- **Route hooks** — only when that route’s UI needs client behaviour
- **Calculator** — single `useCalculatorFlow` tree; branch JSON in `content/calculator/`
- **Never** import `src/logic`

---

## 9. Context7 vs web — conflict note

| Topic              | Context7 (Next 16.4.5, 2025 docs)                          | This repo                                        |
| ------------------ | ---------------------------------------------------------- | ------------------------------------------------ |
| HTML caching / PPR | `cacheComponents`, `use cache` encouraged for static parts | ADR-0005: dynamic HTML + nonce; not enabled      |
| Image LCP          | `preload` on Image                                         | `MediaImage` + tier `critical`                   |
| Motion branding    | motion.dev (Framer Motion successor)                       | Motion 14 in stack; follow motion.dev React docs |

When implementing performance work, **read ADR-0005 first**, then Next caching
guides for **optional** future migrations.

---

## 10. Agent checklist before UI work

1. Read nearest folder `README.md` brief (Purpose / Trap / Incident).
2. Place file by **route usage** (site / shared / slug).
3. Pick atom → molecule → organism → template from §2.1.
4. Copy from JSON via loader; types from contracts.
5. Styles: semantic tokens only; extend existing `site/*.css` sheet.
6. Images: tier + `MediaImage`; run media audit if touching `public/media/`.
7. Client boundary only where needed; hooks for behaviour.
8. `pnpm run check` before claiming done (per AGENTS.md).

---

## 11. Further reading

- [Next.js docs](https://nextjs.org/docs)
- [React docs](https://react.dev)
- [Motion for React](https://motion.dev/docs/react)
- [Atomic Design](https://atomicdesign.bradfrost.com)
- [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/)
- [WCAG 2.2 Quick Ref](https://www.w3.org/WAI/WCAG22/quickref/)
- Repo: `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `TREE.md`, ADR-0003, ADR-0004,
  ADR-0005
