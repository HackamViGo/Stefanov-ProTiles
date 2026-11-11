---
kind: runbook
id: projects-three-layer-gallery
title: "Projects — three-layer gallery (greenfield)"
status: draft
created: 2026-11-11
updated: 2026-11-11
owner: human
related:
  - ../decisions/ADR-0004-raster-images-avif-only.md
  - ../guides/images-and-media.md
  - ../guides/content-guide.md
  - ../standards/eslint-size-limits.md
  - ../../src/ui/components/templates/calculator/CalculatorPageTemplate.tsx
---

# Projects — three-layer gallery (greenfield implementation plan)

> **For agentic workers:** REQUIRED SUB-SKILL: use `subagent-driven-development` (recommended) or `executing-plans` for implementation. Track steps with checkbox (`- [ ]`) syntax. **Do not copy** reference source; treat `.artefacts/Projects Idea./kessler-&-voss-—-corporate-monograph-archive/` as interaction reference only.

**Goal:** Ship an interactive **three-layer** project gallery on `/projects` (accordion preview → full-screen masonry grid → photo lightbox), written **from zero** in this repo’s layers, tokens, and ESLint caps.

**Architecture:** Server loader hydrates a `ProjectsGalleryViewModel`; `ProjectsPageTemplate` stays stateless and mounts one **client organism** (`ProjectsGalleryWorkspace`) that wires pure math + three hooks (same responsibilities as the reference). Styles live in `src/ui/CSS/` (BEM + tokens), not copied Tailwind utility strings from the reference.

**Tech stack:** Next 16, React 19, `next/image`, **`motion`** (`import … from "motion/react"`), Vitest for pure state math.

---

## Global constraints

- **Reference scope:** Only the **3-layer gallery UX** (horizontal accordion, masonry overlay, lightbox). Ignore Kessler branding, corporate fonts, AI Studio / Google GenAI / Firebase, `metadata.json`, `.env.example`, and reference-only docs.
- **No code import from `.artefacts/`** into `src/` — reimplement.
- **Layers:** `content/` → `src/logic/` → `src/contracts/` → `app/projects/page.tsx` → template → organism → molecules → atoms; UI **must not** import Logic.
- **Bulgarian copy** only in `content/*.json`, never in `.tsx`.
- **Assets:** paths under `/media/...` → `public/media/` ([images-and-media.md](../guides/images-and-media.md)).
- **Finish gate:** `pnpm run check` before merge.
- **Allowed change during analysis task:** this file only; implementation touches the tree below.

---

## 1. Reference analysis (what we are replicating)

Source (read-only): `.artefacts/Projects Idea./kessler-&-voss-—-corporate-monograph-archive/`

### 1.1 The three layers (interaction model)

| Layer                    | UI role                                                                                                                             | User entry                               | Exit                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- |
| **L1 — Accordion rail**  | Side-by-side vertical strips (`flexGrow` animation); hover (desktop) or 1st tap (touch) expands preview with stacked “depth” plates | Land on `/projects`                      | Hover away, or open L2                    |
| **L2 — Masonry overlay** | `fixed` full viewport; **shared `layoutId`** morph from strip; cover image fades; CSS multi-column masonry; body scroll lock        | Click strip (desktop) or 2nd tap (touch) | Back control or `Escape` (when L3 closed) |
| **L3 — Lightbox**        | `fixed` modal over L2; prev/next, optional slideshow timer, optional fullscreen API                                                 | Click masonry tile                       | `Escape` (closes L3 only first)           |

**Supporting mechanics (keep concept, rewrite code):**

- Pure functions: accordion click/touch, cyclic lightbox indices, hierarchical `Escape`, URL path builders (`galleryStateMath` equivalents).
- Hooks: accordion interaction, history `pushState` + `popstate` + preload on preview, lightbox + keyboard.
- Motion: `layoutId` pairing strip ↔ overlay shell, `AnimatePresence`, `MotionConfig reducedMotion="user"`.
- Depth hint: two extra images offset on X when strip is in preview (not a fourth “layer” — cosmetic).

### 1.2 Reference file map (for readers only)

| Area       | Reference paths                                                                                                                                                                           | Port?                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Contracts  | `src/contracts/collections.ts`                                                                                                                                                            | **Reshape** → `src/contracts/projects/projectsGallery.ts`                                    |
| Logic      | `src/logic/collections/getCollectionsData.ts`                                                                                                                                             | **Replace** → `parseProjectsGallery` + `loadProjectsPage` extension                          |
| State math | `src/ui/hooks/galleryStateMath.ts` (+ `.test.ts`)                                                                                                                                         | **Rewrite** → `src/ui/hooks/projects/projectsGalleryStateMath.ts`                            |
| Hooks      | `useAccordionInteraction`, `useSeamlessCollectionRoute`, `useLightboxController`                                                                                                          | **Rewrite** under `src/ui/hooks/projects/`                                                   |
| UI         | `CollectionsAccordion`, `AccordionStrip`, `CollectionDepthHint`, `CollectionMasonryView`, `MasonryGridItem`, `CollectionLightbox`, `CorporateActionButton`, `CollectionsShowcaseTemplate` | **Decompose** into ProTiles atoms/molecules + **one** client organism; **no** `lucide-react` |
| CSS        | `src/ui/CSS/gallery.css`                                                                                                                                                                  | **Replace** → `src/ui/CSS/projects/gallery.css` using site tokens                            |
| Routes     | `/` + `/collections/[slug]`                                                                                                                                                               | **ProTiles:** single `/projects` + client URL sync (see §4)                                  |
| Data       | `content/collections.json` (10×24 images)                                                                                                                                                 | **New** `content/projects/gallery.json` (realistic counts)                                   |

### 1.3 What makes copy-paste a bad idea

1. **Template rules:** Reference `CollectionsShowcaseTemplate` is a fat client template with hooks — **forbidden** here (templates: no state/hooks, ~80 lines). Use **Calculator pattern**: `ProjectsPageTemplate` + client `ProjectsGalleryWorkspace` organism ([`CalculatorPageTemplate.tsx`](../../src/ui/components/templates/calculator/CalculatorPageTemplate.tsx)).
2. **Organism graph:** Organisms **must not** import organisms. Reference template stacks three organisms — here **one** client organism composes **molecules** only.
3. **ESLint size:** Reference `CollectionLightbox.tsx` (~224 lines) and `CollectionMasonryView` (~155) exceed our organism/molecule caps ([eslint-size-limits.md](../standards/eslint-size-limits.md)). Split by **job**, not lint shards.
4. **Styling:** Reference is Tailwind-in-TSX + corporate palette (`#D4A359`, `neutral-950`). ProTiles uses **semantic CSS** (`src/ui/CSS/site/*`) and existing fonts (Inter, Playfair) in root layout — map accents to existing tokens / theme.
5. **Site chrome:** Reference is full `h-dvh` with no header. ProTiles always renders `SiteHeader` (`z-index: 50`, theme menu `60`). Overlays must use **`z-index` ≥ 70** (lightbox higher) and a documented stacking plan (§5.3).
6. **Content reality:** Today [`content/projects/projects.json`](../../content/projects/projects.json) is four **home teaser cards** ([content-guide.md](../guides/content-guide.md)); `/projects` body is hero + empty note. Gallery needs a **separate rich schema** (cover, two preview plates, N gallery images with `width`/`height` for stable masonry).

### 1.4 Verdict: greenfield with selective algorithms

| Approach                | When                                                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Greenfield (chosen)** | All TSX/CSS, contracts, parsers, tests                                                                                     |
| **Reuse ideas only**    | State machine table (§1.1), hook responsibilities, `layoutId` key pattern `project-shell-${id}`                            |
| **Do not port**         | Package name `ai-studio-applet`, GenAI, Firebase, Lucide icons, Kessler fonts, 10-collection demo JSON, 240 stock JPG tree |

---

## 2. Dependencies

### 2.1 Required

| Package      | Why                                                       | Notes                                                                                                              |
| ------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **`motion`** | `layoutId`, `motion.*`, `AnimatePresence`, `MotionConfig` | Reference uses `motion@^12.23.24` → `motion/react`. **Peer:** `react` / `react-dom` `^18 \|\| ^19` (matches repo). |

**Install (implementation phase):**

```bash
pnpm add motion@12.23.24
```

Pin exact version in `package.json` to match stack discipline (Next 16 / React 19.3).

### 2.2 Not required

| Package (in reference only)                          | Reason to skip                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------ |
| `@google/genai`, `firebase-tools`                    | AI Studio host                                                           |
| `lucide-react`                                       | Use inline SVG atoms (see `ThemeMenuIcon.tsx` pattern)                   |
| `clsx`, `tailwind-merge`, `class-variance-authority` | Not in ProTiles stack; use CSS classes                                   |
| `masonic`                                            | YAGNI until >30–50 images **per** project ([reference scalability note]) |
| `framer-motion` direct                               | Transitive via `motion`; import from `motion/react` only                 |

### 2.3 Optional peer

`@emotion/is-prop-valid` — listed optional on `motion`; omit unless runtime warns.

### 2.4 Knip / bundle

After adding `motion`, run `pnpm run check:light` — knip should see `motion` as used from client organism/hooks. No knip ignore expected.

---

## 3. Target product behaviour (ProTiles)

### 3.1 Route and home relationship

| Surface                   | Behaviour                                                                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/projects`**           | Primary gallery: **no `PageHero`** (no inner-route border band); L1 accordion → L2 → L3 in `ProjectsGalleryWorkspace` directly under site header (like immersive about-us body, not the shared hero strip) |
| **`/projects/<slug>`**    | Same workspace; `generateStaticParams` from `manifest.json`; unknown slug → `notFound()`                                                                                                                   |
| **URL sync**              | Client `history.pushState` + `popstate`; path helpers `buildProjectGalleryPath` / `parseProjectSlugFromPathname`; shared `layoutId` `project-shell-${id}`                                                  |
| **Home `ProjectGallery`** | Teaser grid unchanged; deep link to `/projects/<slug>` is **backlog** (shared morph from home)                                                                                                             |
| **`emptyMessage`**        | When manifest rows have no AVIF files on disk → `collections.length === 0` → `ProjectsEmptySection`                                                                                                        |

### 3.2 Data registration

- **`content/projects/manifest.json`** — `chrome` labels + `projects[]` with `id`, `slug`, `title`, `subtitle`, `coverAlt` (no per-file image arrays at scale).
- **`public/media/projects/<slug>/*.avif`** — discovered via `listProjectGalleryImages` (ADR-0004).
- Home **`projects/projects.json`** — teaser cards only (whitelist cross-read).

### 3.3 Feature parity tiers

| Feature                                   | MVP (ship first)                 | v1.1        |
| ----------------------------------------- | -------------------------------- | ----------- |
| L1 accordion + depth hint                 | Yes                              | —           |
| L2 masonry + shared layout                | Yes                              | —           |
| L3 lightbox prev/next                     | Yes                              | —           |
| Keyboard: Esc hierarchy, arrows           | Yes                              | —           |
| Touch 2-tap                               | Yes                              | —           |
| Preload first N images on preview         | Yes (N=6)                        | Tune N      |
| Slideshow 3s + progress bar               | No                               | Yes         |
| Fullscreen API                            | No                               | Yes         |
| Image `caption` + px dimensions in footer | Optional short `caption` in JSON | Full footer |

### 3.4 Motion / a11y

- Wrap client subtree in `<MotionConfig reducedMotion="user">`.
- CSS: `@media (prefers-reduced-motion: reduce)` fallbacks — instant opacity, no `flexGrow` animation (match `src/ui/CSS/site/base.css` pattern).
- Focus rings on strip buttons and masonry tiles; `aria-expanded`, `role="dialog"` on lightbox.

---

## 4. Data model (`content/projects/manifest.json` + media folders)

### 4.1 Document shape (data only)

```json
{
  "collections": [
    {
      "id": "bathroom",
      "slug": "banya",
      "title": "…",
      "subtitle": "…",
      "coverImage": {
        "id": "banya-cover",
        "src": "/media/banya.jpeg",
        "alt": "…",
        "width": 1200,
        "height": 1600
      },
      "previewImages": [
        { "id": "…", "src": "…", "alt": "…", "width": 800, "height": 1066 },
        { "id": "…", "src": "…", "alt": "…", "width": 800, "height": 1066 }
      ],
      "images": [
        {
          "id": "…",
          "src": "…",
          "alt": "…",
          "width": 1200,
          "height": 900,
          "caption": "…"
        }
      ]
    }
  ]
}
```

Rules:

- `previewImages` is a **tuple of exactly 2** entries (depth hint).
- `images` includes cover indices or duplicates allowed; minimum **4** frames per collection for credible masonry in MVP.
- `width` / `height` required for masonry `next/image` (reference pattern); obtain via `identify` / encoder pipeline ([media-format-rollout-plan](../../.artefacts/media-format-rollout-plan.md)).
- Keep existing [`projects.json`](../../content/projects/projects.json) for home teasers until a later unify migration — **avoid** breaking `parseHomeData` in v1.

### 4.2 Logic

| File                                         | Responsibility                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| `src/logic/projects/parseProjectsGallery.ts` | Validate JSON; throw descriptive errors (mirror `parseCatalogItem` style) |
| `src/logic/projects/loadProjectsPage.ts`     | **Extend** to return hero + `gallery: ProjectsGalleryViewModel`           |

Register parser tests under `tests/logic/` (Vitest).

### 4.3 Contracts

`src/contracts/projects/projectsGallery.ts` — types only:

- `ProjectGalleryImage`, `ProjectGalleryCollection`, `ProjectsGalleryViewModel` (`collections`, `initialOpenSlug?: string | null` from server when query present — optional for SSR).

Keep [`projectsPage.ts`](../../src/contracts/projects/projectsPage.ts) hero fields; extend page VM or compose:

```typescript
export type ProjectsPageViewModel = {
  hero: PageHeroSlice;
  emptyMessage: string;
  gallery: ProjectsGalleryViewModel;
};
```

---

## 5. UI decomposition (ESLint-aware)

### 5.1 Component tree

```text
ProjectsPageTemplate (server, ≤80 lines)
  PageHero
  ProjectsGalleryWorkspace ("use client", organism, ≤160 lines — wiring only)
    MotionConfig
    ProjectGalleryAccordion (molecule)
      ProjectAccordionStrip × N (molecule, ≤100 lines each)
        ProjectStackDepthHint (molecule or atom)
    ProjectMasonryOverlay (molecule, ≤100 lines)
      ProjectMasonryTile (molecule)
    ProjectPhotoLightbox (molecule, ≤100 lines)
      ProjectLightboxToolbar (molecule)
      ProjectLightboxStage (molecule)
    IconButton / GalleryTextButton (atoms, SVG icons)
```

### 5.2 Hooks (`src/ui/hooks/projects/`)

| Module                          | Max lines strategy                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `projectsGalleryStateMath.ts`   | Pure fns, ≤80                                                                                     |
| `useProjectGalleryAccordion.ts` | Port behaviour from `useAccordionInteraction`                                                     |
| `useProjectGalleryRoute.ts`     | `pushState`, `popstate`, preload, scroll lock — **use query API** not pathname `/collections/...` |
| `useProjectPhotoLightbox.ts`    | Split keyboard effect to `useProjectLightboxKeys.ts` if >75 lines/function                        |

### 5.3 Z-index stack (vs site chrome)

| Layer                      | z-index (proposal) | Note                                   |
| -------------------------- | ------------------ | -------------------------------------- |
| Site header                | 50                 | existing                               |
| Theme menu                 | 60                 | existing                               |
| Masonry backdrop           | 65                 | below overlay shell                    |
| Masonry shell (`layoutId`) | 68                 | covers main, may cover header visually |
| Lightbox                   | 75                 | above header                           |

Document tokens in `gallery.css`; smoke-test mobile nav does not steal focus while overlay open.

### 5.4 CSS

- New: `src/ui/CSS/projects/gallery.css`
- Import from `src/ui/CSS/globals.css` (same as other site partials).
- Classes: `project-gallery`, `project-gallery__strip`, `project-gallery__masonry`, `project-gallery__lightbox`, etc.
- Motion-friendly properties: `flex-grow` on strips via motion `animate`, not only CSS transition.

### 5.5 Motion constants

`src/ui/components/molecules/projects/projectGalleryMotion.ts` (pure constants, no `"use client"`):

```typescript
export const PROJECT_GALLERY_EASE = [0.22, 1, 0.36, 1] as const;
export const PROJECT_GALLERY_TWEEN = {
  type: "tween" as const,
  duration: 0.65,
  ease: PROJECT_GALLERY_EASE,
};
```

---

## 6. Implementation phases (tasks)

### Phase 0 — Decisions (human, ~30 min)

- [ ] Confirm accordion is **below** `PageHero` vs **immersive** (hides hero while L2 open only).
- [ ] Confirm MVP defers slideshow + fullscreen (§3.3).
- [ ] Confirm v1 URLs use `?project=` query, not `/projects/[slug]`.
- [ ] Pick initial collection count (4–6) and frames per collection (6–12) aligned with real `public/media/`.

### Phase 1 — Dependency + contracts + math (TDD)

**Files:**

- Create: `src/contracts/projects/projectsGallery.ts`
- Create: `src/ui/hooks/projects/projectsGalleryStateMath.ts`
- Create: `tests/ui/projectsGalleryStateMath.test.ts`
- Modify: `src/contracts/projects/projectsPage.ts`
- Modify: `package.json` / lockfile (`motion`)

**Steps:**

- [ ] **Step 1:** Copy test cases from reference `galleryStateMath.test.ts` behaviour (desktop click, touch 2-tap, lightbox wrap, escape resolution) — adapt names/paths to `project` / `buildProjectsGalleryPath`.
- [ ] **Step 2:** Run `pnpm exec vitest run tests/ui/projectsGalleryStateMath.test.ts` → expect FAIL.
- [ ] **Step 3:** Implement math module.
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5:** `pnpm add motion@12.23.24`.

**Interfaces produced:**

- `computeNextAccordionClickState`, `getNextLightboxIndex`, `getPrevLightboxIndex`, `resolveEscapeAction`, `buildProjectsGalleryPath`, `parseProjectSlugFromSearch`

### Phase 2 — Logic + content

**Files:**

- Create: `content/projects/gallery.json` (BG strings, real `/media/` paths)
- Create: `src/logic/projects/parseProjectsGallery.ts`
- Create: `tests/logic/parseProjectsGallery.test.ts`
- Modify: `src/logic/projects/loadProjectsPage.ts`
- Modify: `docs/guides/content-guide.md` (row for `gallery.json` + `/projects` behaviour)

**Steps:**

- [ ] **Step 1:** Failing parser test with minimal valid fixture object.
- [ ] **Step 2:** Implement parser (tuple `previewImages`, non-empty `images`, positive dimensions).
- [ ] **Step 3:** Wire loader; smoke loader in `tests/logic` or extend content audit smoke.
- [ ] **Step 4:** Author `gallery.json` with at least **one** full collection.

### Phase 3 — Hooks

**Files:**

- Create: `src/ui/hooks/projects/useProjectGalleryAccordion.ts`
- Create: `src/ui/hooks/projects/useProjectGalleryRoute.ts`
- Create: `src/ui/hooks/projects/useProjectPhotoLightbox.ts`

**Steps:**

- [ ] Port accordion hook logic (pointer coarse detection, session epoch key).
- [ ] Port route hook — replace `parseCollectionSlugFromPath` with `parseProjectSlugFromSearch(window.location.search)`; initial sync on mount from URL.
- [ ] Port lightbox hook MVP (openAt, close, prev/next, escape hierarchy) — **omit** slideshow/fullscreen timers until v1.1.
- [ ] Manual test checklist in browser (document in PR).

### Phase 4 — UI molecules + CSS

**Files (create):**

- `src/ui/CSS/projects/gallery.css`
- `src/ui/components/atoms/ProjectGalleryIcon.tsx` (prev/next/close/back — inline SVG)
- `src/ui/components/molecules/projects/ProjectStackDepthHint.tsx`
- `src/ui/components/molecules/projects/ProjectAccordionStrip.tsx`
- `src/ui/components/molecules/projects/ProjectGalleryAccordion.tsx`
- `src/ui/components/molecules/projects/ProjectMasonryTile.tsx`
- `src/ui/components/molecules/projects/ProjectMasonryOverlay.tsx`
- `src/ui/components/molecules/projects/ProjectPhotoLightbox.tsx`
- `src/ui/components/organisms/projects/ProjectsGalleryWorkspace.tsx`

**Steps:**

- [ ] Build CSS layout for L1 rail (flex row, strip min-width 0, vertical title mode via CSS class).
- [ ] Implement strips with `motion.article` + `layoutId={`project-shell-${id}`}`.
- [ ] Implement overlay + masonry columns (1 / 2 / 3 / 4 breakpoints mirroring reference).
- [ ] Implement lightbox MVP UI with site typography tokens.
- [ ] Wire organism: hooks + molecules only; **≤160 lines** in organism (delegate markup to molecules).

### Phase 5 — Page integration

**Files:**

- Modify: `src/app/projects/page.tsx` (pass `initialOpenSlug` from `searchParams` if using RSC searchParams — optional)
- Modify: `src/ui/components/templates/projects/ProjectsPageTemplate.tsx`
- Modify: `src/ui/components/organisms/projects/ProjectsEmptySection.tsx` (use when `collections.length === 0`)

**Steps:**

- [ ] Template: hero + `ProjectsGalleryWorkspace` or empty section.
- [ ] Remove placeholder-only body when gallery has data.
- [ ] Update home card links in `content/projects/projects.json` → `/projects?project=<slug>`.

### Phase 6 — Verification

- [ ] `pnpm run check`
- [ ] Browser: desktop hover, touch 2-tap emulation, back button with query URL, reduced-motion OS setting.
- [ ] `reference/visual-check.md` computed-style probe on strip, tile, lightbox focus ring.
- [ ] Update `tests/manifest.lock.json` if new tests added (registry gate).

---

## 7. Testing matrix

| Area          | Test type                    | File                                                                          |
| ------------- | ---------------------------- | ----------------------------------------------------------------------------- |
| State math    | Vitest unit                  | `tests/ui/projectsGalleryStateMath.test.ts`                                   |
| JSON parser   | Vitest unit                  | `tests/logic/parseProjectsGallery.test.ts`                                    |
| Loader smoke  | Existing audit/smoke pattern | extend `scripts/content-audit/smokeSiteLoaders.ts` if needed                  |
| Motion layout | Manual / browser only        | layoutId glitch watch on **second** open/close cycle (known Motion edge case) |
| a11y          | Manual                       | axe or keyboard-only pass on L3                                               |

---

## 8. Risks and mitigations

| Risk                                                | Mitigation                                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Header visible over overlay                         | z-index table §5.3; optional `isolation` on overlay                                    |
| `layoutId` mismatch / flash                         | Unique ids per collection; keys on `AnimatePresence`; same `layoutId` on strip + shell |
| ESLint cap violations                               | Split lightbox into toolbar + stage; keep organism as wiring                           |
| Large images / LCP                                  | `priority` on first 2–4 strips; lazy below fold in masonry                             |
| Content dualism (`projects.json` vs `gallery.json`) | Document in content-guide; unify in future ADR                                         |
| Query URL SEO                                       | Accept for v1; v2 pretty URLs if needed                                                |
| Motion bundle size                                  | Single route client boundary; no import motion in server components                    |

---

## 9. Post-ship / backlog

- [ ] Slideshow + fullscreen (reference parity)
- [ ] `app/projects/[slug]/page.tsx` for shareable paths
- [ ] IntersectionObserver chunking when any collection > 30 images
- [ ] Replace home teaser grid with deep link polish (hover video, etc.)
- [ ] ADR if gallery hooks need ESLint folder override (like calculator `200` lines)

---

## 10. Self-review (spec coverage)

| Requirement                      | Plan section              |
| -------------------------------- | ------------------------- |
| 3 layers only                    | §1.1                      |
| No Google / AI Studio carry-over | §Global constraints, §1.4 |
| Greenfield vs port               | §1.3–1.4                  |
| `motion` dependency              | §2                        |
| No other deps                    | §2.2                      |
| ProTiles architecture            | §3, §5, Phase 5           |
| Content / media paths            | §4                        |
| ESLint / file splits             | §5                        |
| No code changes during analysis  | Only this file written    |

**Placeholder scan:** None — paths and task steps are concrete.

---

## 11. Execution handoff

Plan file: `docs/plan/projects-three-layer-gallery.md`

**Execution options:**

1. **Subagent-driven** — one task per phase with review between phases.
2. **Inline** — same session, stop at each phase for `pnpm run check`.

**Recommended start:** Phase 1 (math tests + `motion` pin) after Phase 0 decisions are confirmed.
