---
kind: decision
id: ADR-0002
title: "Content layer — nine folders, page ownership, cross-page whitelist"
status: active
created: 2026-11-09
updated: 2026-11-10
owner: human
related:
  - ../standards/decisions.md
  - ADR-0003-src-layer-architecture.md
  - ../plan/archive/content-folder-layout-refactor.md
  - ../guides/content-guide.md
  - ../../content/cross-page-whitelist.yaml
---

# Content layer — nine folders, page ownership, cross-page whitelist

## Context

All user copy lives under `content/` as JSON. Files today sit mostly in the flat `content/` root, which blurs site chrome, main routes, and features.

We want **nine top-level directories only**: `site/` plus **eight main routes** (`home`, `services`, `projects`, `price-list`, `about-us`, `privacy-policy`, `contacts`, `calculator`). **Filenames stay descriptive** (`calculator-page.json`, not `main.json`). Loaders change path strings only.

A file may **belong** to one route folder but be **read** from another loader (e.g. home reads `services/services.json`). That is allowed **only** when registered in `content/cross-page-whitelist.yaml`, with a short reason. A separate ADR per entry is **not** required — only when the exception sets policy beyond one shared JSON.

## Decision

### Layout (invariant)

Under `content/` there are **only**:

| Directory         | Role                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `site/`           | Shell, shared catalog, shared inner-page hero index, meta — **not** owned by a single main route |
| `home/`           | Data for `/` only, plus whitelisted reads from other page folders                                |
| `services/`       | Data for `/services`                                                                             |
| `projects/`       | Data for `/projects`                                                                             |
| `price-list/`     | Data for `/price-list`                                                                           |
| `about-us/`       | Data for `/about-us`                                                                             |
| `privacy-policy/` | Data for `/privacy-policy`                                                                       |
| `contacts/`       | Data for `/contacts`                                                                             |
| `calculator/`     | Data for `/calculator`                                                                           |

No other subdirectories. **No loose `*.json` at `content/` root** (except `README.md`, `cross-page-whitelist.yaml`).

**Site folder (initial):** `site-meta.json`, `chrome-ui.json`, `navigation.json`, `footer.json`, `page-hero.json`, `list-of-prices.json`, `pricing-display-labels.json`.

**Page folders:** each route’s JSON files live only under its folder (e.g. `home/home-hero.json`, `services/services.json`, `calculator/calculator-page.json`, branch flows under `calculator/`).

### Ownership rule

Every `content/{page}/*.json` file is **owned** by `{page}`. Loaders for **other** pages must **not** read it unless the path appears in **`content/cross-page-whitelist.yaml`** with:

- `owner` — home folder name
- `also_loaded_by` — route ids that may load it
- `reason` — one or two sentences (English in repo files)
- `adr` — optional; use only when the exception changes global policy, not for routine shared catalogs

### Enforcement

A check script (see refactor plan) runs in CI:

1. Disk layout matches the nine-folder invariant.
2. Static scan of `readContentJson("content/...")` in `src/logic/**` (and tests; pre-migration: `src/site/**`) maps each path to loading route(s).
3. Any read of `content/{page}/…` from a loader outside `owner` or `also_loaded_by` → **fail**.
4. Reads under `content/site/` are allowed from any page loader that needs them.

`project.config.json` `contentPaths` stays the registry for tooling; paths must match the layout above.

### Logic location (src layout)

Loaders and parsers live under **`src/logic/**`** per [ADR-0003](ADR-0003-src-layer-architecture.md). Until the src layer migration lands, the repository may still use **`src/site/**`** for the same role — only the path changes, not ownership of Data. ADR-0001 unchanged (calculator code is still one stack; branch data stays JSON under `calculator/`).

## Consequences

- New route JSON: create or extend `content/{page}/`; never add a tenth top-level folder without a new ADR.
- New cross-page read: add a whitelist entry **before** merging the loader change.
- `content/README.md` and content-guide document the tree and point to the whitelist.

## Reference tree

```
content/
├── cross-page-whitelist.yaml
├── site/
├── home/
├── services/
├── projects/
├── price-list/
├── about-us/
├── privacy-policy/
├── contacts/
└── calculator/
```

Historical execution log: [content-folder-layout-refactor.md](../plan/archive/content-folder-layout-refactor.md) (archived).
