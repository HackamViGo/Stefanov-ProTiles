---
kind: runbook
id: owner-action-test-registry-approve
title: "Owner action: approve new gate orchestration test"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: register `tests/gates/gateOrchestrationRegistry.test.ts`

A new Vitest file was added. Agents cannot rewrite `tests/manifest.lock.json` / `.sig` without your approve key.

From the repo root (with `.USER/test-registry-approve-key.txt` or `TEST_REGISTRY_APPROVE_KEY`):

```bash
TEST_REGISTRY_APPROVE_REASON="gate orchestration registry contract" pnpm run test:registry:approve
```

Then commit the updated `tests/manifest.lock.json` and `tests/manifest.lock.json.sig` when you choose to commit (agent will not commit).
