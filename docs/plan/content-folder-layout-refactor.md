---
kind: runbook
id: content-folder-layout-refactor
title: "Content folder layout refactor (TDD)"
status: active
created: 2026-11-09
updated: 2026-11-09
owner: human
related:
  - ../decisions/ADR-0002-content-layer-folder-layout.md
  - ../standards/decisions.md
  - ../guides/content-guide.md
  - ../../content/cross-page-whitelist.yaml
  - calculator-completion.md
---

# Content folder layout refactor (TDD)

Implements [ADR-0002](../decisions/ADR-0002-content-layer-folder-layout.md). **Filenames unchanged; paths and layout enforced.**

## Target layout (9 folders only)

```
content/
├── cross-page-whitelist.yaml
├── site/
│   ├── site-meta.json
│   ├── chrome-ui.json
│   ├── navigation.json
│   ├── footer.json
│   ├── page-hero.json
│   ├── list-of-prices.json
│   └── pricing-display-labels.json
├── home/
│   ├── home-hero.json
│   ├── trust-points.json
│   └── testimonials.json
├── services/
│   └── services.json
├── projects/
│   └── projects.json
├── price-list/
│   └── pricing-page.json
├── about-us/
│   └── about-us.json
├── privacy-policy/
│   └── privacy-policy.json
├── contacts/
│   └── contacts.json
└── calculator/
    ├── calculator-page.json
    ├── inquiry-calculator-append.json
    ├── bathroom.json
    ├── interior.json
    ├── exterior.json
    └── staircase.json
```

**Cross-page reads (pre-registered):** see [cross-page-whitelist.yaml](../../content/cross-page-whitelist.yaml). Add an entry (with `reason`) before any new loader reads another page’s JSON.

## Whitelist + ownership check (Step 0b)

Add `scripts/check-content-layout.ts` and wire to `check:light` (or `pnpm audit:content-layout`).

**Inputs:**

- Allowed top-level dirs: `site` + eight page slugs from ADR-0002.
- `content/cross-page-whitelist.yaml`.
- Map each loader file (`loadHomePage.ts`, …) → route id `home`, …
- Regex scan: `readContentJson("content/...")` under `src/site/**`, `tests/**`, `scripts/content-audit/**`.

**Rules:**

| Path prefix                 | Allowed readers                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| `content/site/`             | Any loader                                                                                 |
| `content/{page}/`           | Loaders for `owner` **or** routes in `also_loaded_by` for that exact path in the whitelist |
| Else (root, unknown folder) | **Fail**                                                                                   |

**Per whitelist entry:** 1–2 sentences in `reason`; `adr` field only when policy beyond a single shared file needs a new ADR (usually omit).

**ADR:** do not open ADR-0003 per whitelist row; extend YAML + review.

## TDD order

### Step 0 — Layout contract (RED)

- `tests/site/content/contentLayout.test.ts` — expects nine folders, no root JSON files.
- `scripts/check-content-layout.ts` — fails on current flat `content/`.

### Step 1 — Move JSON (`git mv`)

All files into target tree; add `cross-page-whitelist.yaml` (already lists `services`, `projects`).

### Step 2 — Loaders + config (GREEN)

- `project.config.json` `contentPaths`
- All `readContentJson` paths
- Tests reading `content/…` directly

### Step 3 — Ownership script (GREEN)

- Run `check-content-layout`; fix stray cross-page reads or whitelist.

### Step 4 — Docs

- `content/README.md`, content-guide, ARCHITECTURE Data paragraph.

### Verify

```bash
pnpm exec vitest run tests/site/content
node scripts/check-content-layout.ts
pnpm test:audit
pnpm audit:localize
pnpm run check
```

## Checklist

- [x] `check-content-layout.ts` + whitelist on disk
- [x] Nine-folder layout; no root JSON
- [x] Loaders + `project.config.json`
- [x] Cross-page reads match whitelist only
- [x] `check:light` includes layout script
- [x] ADR-0002 + `content/README.md` updated; runbook → `active`

## Out of scope

- ESLint ban on raw `readContentJson` strings (optional later)
- JSON key / schema changes
- `src/` calculator code moves (ADR-0001)
