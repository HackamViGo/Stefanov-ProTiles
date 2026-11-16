---
kind: runbook
id: 008-gate-006-frontmatter-light-esc04
title: "Owner action: GATE-006 light profile omits full frontmatter (ESC-04 B)"
status: active
created: 2026-11-15
updated: 2026-11-16
owner: human
---

## Owner action: document ESC-04 (B) for GATE-006

Disposition recorded here is **(B)** from the gate-integrity report
(2026-11-12). No registry change. `scripts/gates/README.md` states the
omission.

Source:
`docs/plan/axis-prompts/gate-integrity-and-bypass-resistance/reports/gate-integrity-and-bypass-resistance-report-2026-11-12.md`
(ESC-04). Backlog: `MASTER_PROJECT_AUDIT_BACKLOG.md` GATE-006.

## Options

| Option | Meaning                                                                                                  | Consequence                                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| (A)    | Add full-repo `check:frontmatter` to `--profile=light` / `check:light`                                   | Every legacy light run pays a full markdown sweep. Closes the cost gap. Heavier `check:light` and `lint:gate`.                                               |
| (B)    | Keep full-repo frontmatter out of the light profile. Tier 1 (path and fallback) and tier 2 still run it. | `check:light` stays the legacy set. A markdown-only edit that is never staged and never pushed can miss the full-repo sweep until tier 1 fallback or tier 2. |

**Recommendation (axis):** (B) unless doc-only churn is high.

## What (B) means in this tree

- `LEGACY_CHECK_LIGHT_IDS` in `scripts/gates/registry.ts` has no
  `frontmatter` id. `selectLightProfile()` is what `--profile=light` runs.
- Tier 1 selects id `frontmatter` when `isMarkdownGatePath` matches, and also
  when `--fallback-all` runs with an empty file list
  (`pnpm run check:commit`). That command is full-repo
  `pnpm run check:frontmatter`.
- Tier 0 stays file-scoped (`frontmatter-file`).
- Tier 2 always includes `frontmatter` (`TIER2_EXTRA_IDS`). Pre-push and CI
  use tier 2.

## Done in this pass

`scripts/gates/README.md` section "Light profile and frontmatter (GATE-006 /
ESC-04 B)".

## Revisit (A) only if

Doc-only churn is high and `check:light` is the run people trust without a
later tier 2. Then add `"frontmatter"` to `LEGACY_CHECK_LIGHT_IDS` and drop
this omission note. That is an owner choice; it is not applied here.
