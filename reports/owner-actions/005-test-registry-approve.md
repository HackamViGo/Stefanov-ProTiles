---
kind: runbook
id: owner-action-test-registry-approve
title: "Owner action: approve new gate orchestration test (SUPERSEDED)"
status: deprecated
created: 2026-11-14
updated: 2026-11-16
owner: human
---

## Superseded 2026-11-16

Owner removed `test:registry:approve`, the hash manifest, and
`test:registry:check`. Replacement gate:
`pnpm run check:test-assertion-floor` (it/expect counts must not drop vs HEAD).
See kb:100abbc5-d33b-485f-974c-3d6cd0432a43.
