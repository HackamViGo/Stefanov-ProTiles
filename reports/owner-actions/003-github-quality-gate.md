---
kind: runbook
id: owner-action-github-quality-gate
title: "Owner action: update quality-gate.yml"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: `.github/workflows/quality-gate.yml`

Agents cannot edit GitHub workflows (safeguard). Keep checkout, pnpm, Node, install, and Playwright install steps. Replace the two quality steps with a single step:

```yaml
- name: Quality gate (tier 2)
  env:
    CI: "true"
    TEST_REGISTRY_APPROVE_KEY: ${{ secrets.TEST_REGISTRY_APPROVE_KEY }}
  run: pnpm exec tsx scripts/gates/run.ts --tier=2
```

**Why:** Same runner as pre-push. Drops the duplicate standalone `test:registry:check` (still runs inside tier 2). Adds full frontmatter + localize + design-token audits to CI (coverage gap fix).

Optional: change Playwright install to `pnpm run test:e2e:install` for script parity.
