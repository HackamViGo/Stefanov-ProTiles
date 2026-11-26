---
kind: standard
id: decisions
title: "Decisions"
status: active
created: 2026-11-04
updated: 2026-11-25
owner: human
applies_to: ["docs/adrs/**"]
related:
  - ../templates/decision.md
  - ../schemas/decision.schema.yaml
  - ../adrs/ADR-0006-knowledge-memory-protocol.md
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

**Product and layer rules:** [ARCHITECTURE.md](../../ARCHITECTURE.md).

ADR index (`docs/adrs/`):

- [ADR-0006-knowledge-memory-protocol.md](../adrs/ADR-0006-knowledge-memory-protocol.md)
  — knowledge-memory protocol, Incident/Trap README lines, confidence (**active**).

Deprecated (historical only):
[docs/adrs/archive/](../adrs/archive/) — ADR-0001…0005. Do not use as sources of
truth; current layer rules are in [ARCHITECTURE.md](../../ARCHITECTURE.md).
Size caps: [eslint-size-limits.md](eslint-size-limits.md).
