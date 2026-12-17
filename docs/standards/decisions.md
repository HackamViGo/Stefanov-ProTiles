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

Current layer rules are in [ARCHITECTURE.md](../../ARCHITECTURE.md).
What the calculator does is in [docs/pages/calculator/](../pages/calculator/common.md).

ADR index (`docs/adrs/`, 22 files). Each line links to the file.

- [ADR-0011](../adrs/ADR-0011-deep-links-not-a-server-route.md): Deep links
  instead of a server route for delivery
- [ADR-0012](../adrs/ADR-0012-two-hooks-six-helper-files.md): Two hooks, six
  helper files, one hook call in the template
- [ADR-0013](../adrs/ADR-0013-stock-gates-and-few-custom-checks.md): Gates are
  stock tools plus a few small custom checks
- [ADR-0014](../adrs/ADR-0014-deviations-need-an-inline-reason.md): Deviations
  need an inline reason and gate files are protected
- [ADR-0016](../adrs/ADR-0016-spec-ids-strict-per-built-spec.md): spec-ids
  enforces unmapped rule tests only for built specs
- [ADR-0018](../adrs/ADR-0018-content-schema-checks-calculator-json.md):
  content-schema validates the calculator JSON against the public catalog
- [ADR-0019](../adrs/ADR-0019-ci-sample-contact-phone.md): CI sets a sample
  contact phone for the contacts e2e
- [ADR-0023](../adrs/ADR-0023-security-overrides-for-transitive-dev-deps.md):
  Exact-version overrides for vulnerable transitive dev dependencies
- [ADR-0024](../adrs/ADR-0024-fail-loud-scripts-and-agents.md): Fail loud: one
  retry, then stop, in every script and agent run
- [ADR-0026](../adrs/ADR-0026-superpowers-replaces-orchestrated-workflow.md):
  Superpowers skills replace the orchestrated issue workflow
- [ADR-0027](../adrs/ADR-0027-dev-branch-replaces-calculator.md): The dev branch
  replaces Calculator as the working branch
- [ADR-0028](../adrs/ADR-0028-cursor-removed-agent-tooling-in-claude.md): Cursor
  is removed; agent tooling lives in .claude
- [ADR-0029](../adrs/ADR-0029-repo-scout-read-only-shell.md): repo-scout may run
  read-only shell commands
- [ADR-0030](../adrs/ADR-0030-translator-is-a-reference-for-brainstorming.md):
  Translator is a reference skill that brainstorming reads
- [ADR-0031](../adrs/ADR-0031-site-header-rules-in-spec-md.md): Site header
  rules live in SPEC.md section 13
- [ADR-0033](../adrs/ADR-0033-guard-no-longer-scans-shell-for-gate-files.md):
  The guard no longer scans shell commands for gate files
- [ADR-0034](../adrs/ADR-0034-sample-reviews-only-on-dev-and-preview.md): Sample
  reviews show only on dev and Vercel preview
- [ADR-0035](../adrs/ADR-0035-folder-rules-and-no-local-gate-file-block.md):
  Folder rules replace folder READMEs; no local gate-file block
- [ADR-0037](../adrs/ADR-0037-prettier-skips-agent-folders.md): Prettier skips
  the agent folders
- [ADR-0038](../adrs/ADR-0038-page-documents-in-docs-pages.md): Page documents
  live in docs/pages and SPEC.md lists rule IDs
- [ADR-0039](../adrs/ADR-0039-contact-form-opens-the-visitors-mail.md): The
  contact form opens the visitor's mail instead of sending
- [ADR-0040](../adrs/ADR-0040-format-on-edit-hook-and-mobile-check.md): Format
  on edit and a mobile check skill
