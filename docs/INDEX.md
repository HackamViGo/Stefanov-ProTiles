---
kind: standard
id: docs-index
title: "Documentation index"
status: active
created: 2026-11-26
updated: 2026-12-17
owner: human
related:
  - ../ARCHITECTURE.md
  - ../GLOSSARY.md
  - ../GLOSSARY-MAP.md
---

## Docs index

Start with `docs/agent/start-here.md`. It links to the rest.

## Agent entry

- `docs/agent/start-here.md`: what the site is, rules, commands, known gaps.

## Reference (facts from the code)

- `docs/reference/calculator.md`: calculator flow, pricing, storage, handoff.
- `docs/reference/storage-and-security.md`: localStorage keys, contact env vars,
  CSP, redirects.
- `docs/reference/gates.md` (owner document): what each gate checks.
- `ARCHITECTURE.md` (root): layers and folder rules.
- `DESIGN-SYSTEM.md` (root, owner document): tokens and components.

## Runbooks (how to do a task)

- `docs/runbooks/setup.md`: local setup.
- `docs/runbooks/deploy.md`: deploy path, approvals, rollback.
- `docs/runbooks/add-page.md`: add a page.
- `docs/runbooks/update-contact-info.md`: change the phone and email.
- `docs/runbooks/troubleshooting.md`: common failures and fixes.
- `docs/runbooks/exterior-deck-media.md`, `docs/runbooks/projects-gallery-media.md`:
  media for the exterior and the projects gallery.

## Standards

- `docs/standards/`: contributing, decisions, naming, typescript, tsdoc, testing,
  secrets, runbooks.
- `docs/standards/decisions.md`: index of all 22 ADRs.

## Guides

- `docs/guides/mobile-experience-plain-language.md`: mobile rules in plain words.
- `docs/guides/seo-and-analytics.md`: SEO state (not re-verified; see
  `docs/agent/start-here.md` for the known gaps).

## Owner documents (edited only by the owner and Claude)

- `SPEC.md`: rule IDs. `AGENTS.md`, `CLAUDE.md`: agent rules.
- `docs/pages/**`: page rules, design, plans per page.
- `docs/adrs/**`: decisions. `PLAN.md`: what is left.
- `SECURITY.md`, `OWNERS.md`, `GLOSSARY.md`, `GLOSSARY-MAP.md`.

## Working areas

- `docs/superpowers/`: specs and plans written by the Superpowers skills.
- `docs/templates/`, `docs/schemas/`: templates for ADRs and runbooks.
