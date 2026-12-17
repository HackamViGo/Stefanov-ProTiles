---
kind: standard
id: runbooks
title: "Runbooks"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["docs/runbooks/**"]
related:
  - ../templates/runbook.md
  - ../schemas/runbook.schema.yaml
---

## Runbooks

A runbook records the steps of one operational task. Prefer `kind: runbook` with
`docs/templates/runbook.md` and `docs/schemas/runbook.schema.yaml`. New runbook
files live under `docs/runbooks/`.

**Exception:** some files under `docs/runbooks/` intentionally use
`kind: standard` when they need the base document schema’s flexibility (for
example shared setup/deploy guidance that is not a single procedure). That is
allowed; do not mass-rekind them without an owner decision.

## Active runbooks

| File                                                               | Kind     | Role                                    |
| ------------------------------------------------------------------ | -------- | --------------------------------------- |
| [setup.md](../runbooks/setup.md)                                   | standard | Local Node/pnpm, env, Husky, editor     |
| [deploy.md](../runbooks/deploy.md)                                 | standard | Build artifact and hosting notes        |
| [troubleshooting.md](../runbooks/troubleshooting.md)               | standard | Common local and CI failures            |
| [add-page.md](../runbooks/add-page.md)                             | runbook  | New page slug + JSON + loader checklist |
| [projects-gallery-media.md](../runbooks/projects-gallery-media.md) | runbook  | `/proekti` manifest + AVIF folders      |
