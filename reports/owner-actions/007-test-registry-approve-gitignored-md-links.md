---
kind: runbook
id: owner-action-test-registry-approve-gitignored-md-links
title: "Owner action: register gitignored markdown links audit test"
status: deprecated
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: register `tests/audit/gitignoredMarkdownLinks.test.ts`

**Done 2026-11-14** — `test:registry:approve` wrote `tests/manifest.lock.json` + `.sig` (93 entries). Leave uncommitted for the owner to commit when ready.

Original command used:

```bash
TEST_REGISTRY_APPROVE_REASON="HYGIENE-003 gitignored markdown link regression" pnpm run test:registry:approve
```
