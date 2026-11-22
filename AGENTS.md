---
kind: standard
id: agents
title: "Agent rules"
status: active
created: 2026-11-04
updated: 2026-11-18
owner: human
related:
  - docs/decisions/ADR-0006-knowledge-memory-protocol.md
  - docs/runbooks/knowledge-memory-backup.md
---

## Agent rules

This file is for **Cursor agents** in this repo. Non-Cursor agents and external
runners are out of scope here.

## Safeguards (read first)

Before editing code, read [`.cursorrules`](.cursorrules) at the repository root
(language, zero-warnings, and **Failed Checks**: after three failed attempts
report **Check**, **Location**, **Reason**, **Before**, and **Now**). When a
linter, typecheck, or gate fails: fix the root cause, re-run the relevant
`pnpm run` script, and stop after **three** failed attempts with that structured
report. Do **not** use `git commit --no-verify` or `git push --no-verify`,
weaken hooks, add suppression comments, edit `scripts/bypass-allowlist.json`, or
change gate thresholds unless the owner explicitly asks. New bypasses need an
allowlist row with a **note** and owner review.

Agents **must not** edit [`.cursorrules`](.cursorrules) while agent hooks are on
(safeguard deny). Only the owner changes that file.

**Test assertion floor:** `pnpm run check:test-assertion-floor` fails when
`it(` / `expect(` counts drop vs `HEAD` for any `tests/**/*.test.ts`. There is
no owner approve step and no hash manifest.

When a gate fails, **never** edit safeguard files
(ESLint/knip/Husky/workflows/gate scripts, allowlist) by hand. The owner may
disable **agent** hooks (`stop hooks`) during audits; **ship** git/deploy guards
stay on. See [`scripts/archive/cursor-hooks/README.md`](scripts/archive/cursor-hooks/README.md).

## Source layout (target)

Canonical layers per
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md): **Data**
`content/`, **Logic** `src/logic/`, **UI** `src/ui/` + `src/app/`, **contracts**
`src/contracts/`. UI must not import Logic.

The src layer migration is complete; canonical layout is
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md). Historical
phases: `docs/plan/archive/src-layer-layout-refactor.md` (local snapshot,
gitignored).

## Package manager

Use **pnpm** for this repository (`pnpm install`, `pnpm run <script>`). See
`package.json` `packageManager` and `engines.pnpm`.

**Husky:** **pre-commit** runs `pnpm run check:pre-commit` (fast static gate:
eslint, knip, jscpd, tsc and friends; no tests, build or e2e). **pre-push**
runs full `pnpm run check` (tier 2). `pnpm run check:commit` is tier 1 only —
not the pre-commit hook.

## Clone reproducibility (local-only paths)

These directories are **gitignored** and are missing on a fresh clone:
`.agents/`, `.cursor/` (incl. `hook-state/`), `.scratch/`, `.tmp/`,
`.artefacts/`, `.USER/`, `.vscode/`, `docs/plan/archive/`, build outputs
(`.next/`, `coverage/`). Product code, hooks (Husky), and docs under `docs/`
are tracked.

A fresh clone therefore **lacks** Cursor `alwaysApply` rules under
`.cursor/rules/` (architecture, memory, and related).
Rely on this file,
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md),
[ADR-0006](docs/decisions/ADR-0006-knowledge-memory-protocol.md), and owner
bootstrap of local `.cursor/` when those rules are required.

- **Development server / build:**
  [docs/runbooks/setup.md](docs/runbooks/setup.md) (`pnpm install`, optional
  `.env.local`, `pnpm dev` / `pnpm run check`).
- **Architecture rules for agents:**
  [docs/decisions/ADR-0003-src-layer-architecture.md](docs/decisions/ADR-0003-src-layer-architecture.md),
  [ARCHITECTURE.md](ARCHITECTURE.md) (narrative), and
  `.cursor/rules/architecture.mdc` when present locally (`alwaysApply`). Root
  [`.cursorrules`](.cursorrules) is language and safeguard policy only — not
  layer boundaries.
- **Memory protocol:**
  [ADR-0006](docs/decisions/ADR-0006-knowledge-memory-protocol.md) is the
  tracked canonical summary; full operational detail lives in local
  `.cursor/rules/memory.mdc` when present. Backup:
  [docs/runbooks/knowledge-memory-backup.md](docs/runbooks/knowledge-memory-backup.md).
  This file does **not** restate the full memory protocol.
- **Owner secrets:** only under `.USER/` (never commit).

## Memory and folder README

- **Protocol:** local `.cursor/rules/memory.mdc` (`alwaysApply`) when present —
  knowledge-memory MCP, Incident/Trap, confidence, README depth. Tracked
  pointer: [ADR-0006](docs/decisions/ADR-0006-knowledge-memory-protocol.md).
- **Templates:** two pinned memories with tag `TEMPLATE` only (Memory field
  template + README field template); find via `search_knowledge` / pin list.
- **Save vs update:** unexpected error → `search_knowledge` first; no hit →
  `save_learning`; existing memory for the same issue → `update_learning`
  (confidence back to `experimental`).
- **Trap already in a README:** when you fix that problem (even if the line has
  no `kb:` yet), you **must** save/update a memory and add/update `(kb:<id>)` on
  that line. Do not mass-rewrite old Trap lines without a fix.

Before you create, edit, or delete files in a directory, check whether that
directory contains a `README.md`. If it does, **read it first** — it defines
local conventions, mandatory workflows, or exclusions (for example
`.scratch/README.md`, `content/` trees, or feature folders). Do not skip this
step even if the task seems small. Full README brief / depth rules:
`.cursor/rules/memory.mdc` (local) /
[ADR-0006](docs/decisions/ADR-0006-knowledge-memory-protocol.md).

## Images

- **Product images** (for the site, under `public/`): keep there. Do **not**
  delete or move anything in `public/` unless the user explicitly asks.
- **Scratch images** (screenshots, QA comparisons, temporary exports): only
  under `.tmp/`.
- When the related scratch work is finished, delete those `.tmp/` files. Do not
  commit scratch images.
- “Not yet referenced in code” does **not** mean an image in `public/` is
  disposable.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI). There is no local
task ledger. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`,
`ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + ADRs under `docs/decisions/`. See
`docs/agents/domain.md`.
