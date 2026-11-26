---
kind: standard
id: agent-reference-ui-architecture
title: "Agent reference — UX, cache, and stack"
status: active
created: 2026-11-19
updated: 2026-11-25
owner: human
applies_to: ["src/ui/**", "src/app/**", "src/logic/**", "public/media/**"]
related:
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - images-and-media.md
---

> **IF YOU SEE THIS MESSAGE, DON'T USE IT. STOP RIGHT NOW AND ASK THE OWNER
> WHETHER THIS FILE WAS ACTUALIZED.**

## Agent reference — UX, cache, and stack

Layer and import rules live in
[ARCHITECTURE.md](../../ARCHITECTURE.md). Size caps:
[eslint-size-limits.md](../standards/eslint-size-limits.md). Folders live in
[ARCHITECTURE.md](../../ARCHITECTURE.md). Look and the component inventory live
in [DESIGN-SYSTEM.md](../../DESIGN-SYSTEM.md). Image files live in
[images-and-media.md](images-and-media.md). With a local `.cursor/` tree, UI
work follows `.cursor/skills/frontend/SKILL.md`.

Authoritative repo rules supersede generic framework blogs when they conflict.
Product code and this doc are English. Bulgarian copy lives only in
`content/*.json`.

| Question                             | Read                                                        |
| ------------------------------------ | ----------------------------------------------------------- |
| Which column or import               | [ARCHITECTURE.md](../../ARCHITECTURE.md)                    |
| Size / complexity / jscpd caps       | [eslint-size-limits.md](../standards/eslint-size-limits.md) |
| Which folder                         | [ARCHITECTURE.md](../../ARCHITECTURE.md)                    |
| How it looks, which component exists | [DESIGN-SYSTEM.md](../../DESIGN-SYSTEM.md)                  |
| Token tiers and names                | `.cursor/skills/frontend/reference/tokens.md`               |
| Where a new component file goes      | `.cursor/skills/frontend/reference/atomic/`                 |
| How to write or audit UI             | `.cursor/skills/frontend/reference/workflows/`              |
| Image paths and AVIF                 | [images-and-media.md](images-and-media.md)                  |
| Hooks placement                      | [ARCHITECTURE.md](../../ARCHITECTURE.md)                    |

What follows is the part those documents do not cover.

## Stack — React 19 and Next.js 16

### Server vs Client Components

- **Default:** Server Components in `app/` and templates (no `"use client"`
  unless needed).
- **Client:** interactivity, `useState`, `useEffect`, browser APIs, Motion,
  pathname — mark `"use client"`.
- **Composition:** pass Server output as `children` into Client shells (React
  docs pattern).
- **Do not** fetch marketing JSON in Client; loaders already ran on the server.

### Caching

**CSP nonce (ARCHITECTURE.md):** per-request CSP **nonce** → public **HTML is
dynamic**; edge HTML cache is intentionally sacrificed.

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
nonce work on `next-router-prefetch` (ARCHITECTURE.md Rendering and CSP).

### Images

- Pre-optimized **AVIF** under `public/media/<slug>/` or `shared/`.
- **`MediaImage`** with `unoptimized`, real `width`/`height`, **`tier`**:
  `critical` | `near-fold` | `masonry` | `lazy`.
- Next 16: prefer **`preload`** for LCP (`priority` on Image is deprecated).
- **≤2 `critical`** per route; masonry uses IntersectionObserver **before**
  Motion entrance (skill).
- Lightbox full-size: load on intent, not at page load.

See [images-and-media.md](images-and-media.md).

---

## Motion

- Prefer **`useReducedMotion`** / **`MotionConfig reducedMotion="user"`** —
  disable transform-heavy motion; keep opacity/color where safe.
- **`prefers-reduced-motion`** also in `site/base.css`, `buttons.css`,
  `sections.css` (no hover lift).
- **Layout animations** (`layout` prop) are expensive — use on bounded subtrees
  (e.g. projects gallery), not on global chrome.
- Do not fight CSP: `style-src 'unsafe-inline'` is accepted for Motion/React
  inline styles (ARCHITECTURE.md / SECURITY.md) — still minimize gratuitous motion.

---

## UX laws, heuristics, accessibility

### Nielsen’s 10 heuristics (NN/g)

Visibility of status; match real world; user control; consistency; error
prevention; recognition over recall; flexibility; minimalist design; error
recovery; help. Use for **expert review**; they do not replace user tests and do
not subsume full accessibility.

Source: [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

### Laws of UX (marketing site)

| Law         | Practice                                                                   |
| ----------- | -------------------------------------------------------------------------- |
| **Fitts**   | Large tap targets — mobile nav, CTAs (~44px goal; WCAG 2.5.8 minimum 24px) |
| **Hick**    | Few top-level nav items; progressive disclosure                            |
| **Miller**  | ~5–7 primary nav chunks                                                    |
| **Jakob**   | Familiar header / hamburger / footer patterns                              |
| **Doherty** | Snappy drawer and route changes; avoid sluggish overlays                   |

Sources: [lawsofux.com](https://lawsofux.com)

### WCAG 2.2 AA (nav-focused)

Keyboard operable nav; no trap in mobile drawer (Escape, focus return); skip link
to `#main`; `aria-current="page"`; visible focus; contrast 4.5:1 text; 3:1 UI
components; target size (2.5.8). Repo target stated in `DESIGN-SYSTEM.md`.

### WAI-ARIA APG — site navigation

**Do not** use `menu` / `menubar` for main nav link lists. Use **`<nav>`** +
links, or **disclosure** (`button` + `aria-expanded` + `aria-controls`). Mobile
drawer is a disclosure pattern, not a menu widget.

Sources: [Disclosure Navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/),
[Landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/navigation.html)

### Usability testing

**~5 users per round** (NN/g) for task-based scenarios: find services, price
list, contact, submit inquiry. Complement with heuristic pass on nav after fixes.

Source: [Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)

---

## Context7 vs this repo

| Topic              | Context7 (Next 16.4.5, 2025 docs)                          | This repo                                           |
| ------------------ | ---------------------------------------------------------- | --------------------------------------------------- |
| HTML caching / PPR | `cacheComponents`, `use cache` encouraged for static parts | Dynamic HTML + nonce; not enabled (ARCHITECTURE.md) |
| Image LCP          | `preload` on Image                                         | `MediaImage` + tier `critical`                      |
| Motion branding    | motion.dev (Framer Motion successor)                       | Motion 14 in stack; follow motion.dev React docs    |

When implementing performance work, **read ARCHITECTURE.md (Rendering and CSP)
first**, then Next caching guides for **optional** future migrations.

---

## Further reading

- [Next.js docs](https://nextjs.org/docs)
- [React docs](https://react.dev)
- [Motion for React](https://motion.dev/docs/react)
- [Atomic Design](https://atomicdesign.bradfrost.com)
- [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/)
- [WCAG 2.2 Quick Ref](https://www.w3.org/WAI/WCAG22/quickref/)
- Repo: `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`, `images-and-media.md`
