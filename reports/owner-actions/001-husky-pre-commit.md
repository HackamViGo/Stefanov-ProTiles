---
kind: runbook
id: owner-action-husky-pre-commit
title: "Owner action: update .husky/pre-commit"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: `.husky/pre-commit`

Agents cannot edit Husky (safeguard). Replace the file contents with:

```bash
pnpm exec tsx scripts/gates/run.ts --tier=1 --git-staged --fallback-all
```

**Why:** Tier 1 runs path-mapped checks in parallel from the gate registry. `--fallback-all` keeps a full light-equivalent set when the staged list is empty (manual runs). Frontmatter for staged markdown is included via the registry (`frontmatter` on `.md` paths); the old separate `check-frontmatter-staged` line is no longer needed once this is applied.

**Until you apply this:** `pnpm run check:light` still runs `--profile=light` (full legacy light set via the same registry), so today’s hook line `pnpm run check:light` remains safe.
