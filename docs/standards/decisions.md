---
kind: standard
id: decisions
title: "Decisions"
status: active
created: 2026-11-04
updated: 2026-12-08
owner: human
applies_to: ["docs/adrs/**"]
related:
  - ../templates/decision.md
  - ../schemas/decision.schema.yaml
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

- [ADR-0007](../adrs/ADR-0007-hub-and-json-driven-branches.md): Calculator is a
  hub plus four JSON-driven branch pages.
- [ADR-0008](../adrs/ADR-0008-exterior-one-json-path-field.md): Exterior branch
  is one JSON with a path field.
- [ADR-0009](../adrs/ADR-0009-save-answers-on-advance.md): Answers are saved
  when the visitor advances.
- [ADR-0010](../adrs/ADR-0010-catalog-price-times-multiplier.md): One price
  rule: catalog price times multiplier.
- [ADR-0011](../adrs/ADR-0011-deep-links-not-a-server-route.md): Deep links
  instead of a server route for delivery.
- [ADR-0012](../adrs/ADR-0012-two-hooks-six-helper-files.md): Two hooks, six
  helper files, one hook call in the template.
- [ADR-0013](../adrs/ADR-0013-stock-gates-and-few-custom-checks.md): Gates are
  stock tools plus a few small custom checks.
- [ADR-0014](../adrs/ADR-0014-deviations-need-an-inline-reason.md): Deviations
  need an inline reason and gate files are protected.
- [ADR-0026](../adrs/ADR-0026-superpowers-replaces-orchestrated-workflow.md):
  Superpowers skills replace the orchestrated issue workflow.
- [ADR-0027](../adrs/ADR-0027-dev-branch-replaces-calculator.md): The `dev`
  branch replaces `Calculator` as the working branch.
- [ADR-0028](../adrs/ADR-0028-cursor-removed-agent-tooling-in-claude.md):
  Cursor is removed; agent tooling lives in `.claude/`.
- [ADR-0030](../adrs/ADR-0030-translator-is-a-reference-for-brainstorming.md):
  `translator` is a reference skill that `brainstorming` reads.
- [ADR-0036](../adrs/ADR-0036-global-explore-agent-lead-text-by-hook-narrower-gate.md):
  The global `Explore` agent replaces `repo-scout`; lead text comes from a
  SessionStart hook; the gate covers only `settings.json` and `hooks/`.

Deprecated (historical only):
[docs/adrs/archive/](../adrs/archive/). Do not use as sources of
truth; current layer rules are in [ARCHITECTURE.md](../../ARCHITECTURE.md).
What the calculator does is in [SPEC.md](../../SPEC.md).
