---
kind: runbook
id: owner-action-husky-pre-push
title: "Owner action: update .husky/pre-push"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: `.husky/pre-push`

Agents cannot edit Husky (safeguard). Replace the file contents with:

```bash
pnpm exec tsx scripts/gates/run.ts --tier=2
```

**Why:** Tier 2 is the full gate: legacy light checks + `check:frontmatter` +
`audit:localize` + `audit:design-tokens` + one `rm -rf .next && next build` +
Playwright against that build. Removes the double `check:light` before push.

**Until you apply this:** current pre-push still runs `check:light` +
frontmatter + build (no e2e locally). Prefer applying this together with the CI
owner action.
