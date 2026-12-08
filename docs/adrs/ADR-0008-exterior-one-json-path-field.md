---
kind: decision
id: ADR-0008
title: "Exterior branch is one JSON with a path field"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Exterior branch is one JSON with a path field

Exterior step 1 opens three material paths (tiles, raised, stone). The old
file hid this in 23 `visibleWhen` and `branchGate` conditions. Each step now
carries one `path` field, and one filter keeps the steps for the chosen path.
Three separate JSON files were rejected because they need extra loading code
and repeat the common steps.

## Consequences

Every path shows 4 steps. The two stone preparation steps are merged into one.
Answers of an abandoned path are ignored, not deleted.
