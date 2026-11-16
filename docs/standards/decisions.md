---
kind: standard
id: decisions
title: "Decisions"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["docs/decisions/**"]
related:
  - ../templates/decision.md
  - ../schemas/decision.schema.yaml
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../decisions/ADR-0002-content-layer-folder-layout.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../decisions/ADR-0004-raster-images-avif-only.md
  - ../decisions/ADR-0005-nonce-csp-dynamic-rendering.md
  - ../decisions/ADR-0006-knowledge-memory-protocol.md
  - eslint-size-limits.md
  - naming.md
---

## Decisions

A decision that is expensive to change later is an ADR. A decision that is cheap
to change stays in the design system or the relevant standard. Button color and
the number of cards in a grid are cheap. They are not ADRs.

An ADR uses `docs/templates/decision.md` and
`docs/schemas/decision.schema.yaml`. The file name is `ADR-NNNN-kebab-title.md`.
`id` is `ADR-NNNN`. The name rule is in `naming.md`.

ADR index:

- [ADR-0001-calculator-shared-stack-and-folder-size-limits.md](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
  — shared calculator UI/hooks, folder-scoped ESLint caps (active).
- [ADR-0002-content-layer-folder-layout.md](../decisions/ADR-0002-content-layer-folder-layout.md)
  — nine `content/` folders, page ownership, cross-page whitelist (active).
- [ADR-0003-src-layer-architecture.md](../decisions/ADR-0003-src-layer-architecture.md)
  — `src/` layers, slug / `site/` / `shared/` grammar, `app/` URL tree,
  exceptions (active).
- [ADR-0004-raster-images-avif-only.md](../decisions/ADR-0004-raster-images-avif-only.md)
  — product rasters AVIF-only in `public/media/`; SVG icons excluded (active).
- [ADR-0005-nonce-csp-dynamic-rendering.md](../decisions/ADR-0005-nonce-csp-dynamic-rendering.md)
  — per-request CSP nonces via `proxy.ts`; all public HTML routes dynamic
  (active).
- [ADR-0006-knowledge-memory-protocol.md](../decisions/ADR-0006-knowledge-memory-protocol.md)
  — knowledge-memory protocol, Incident/Trap README lines, confidence (active).
