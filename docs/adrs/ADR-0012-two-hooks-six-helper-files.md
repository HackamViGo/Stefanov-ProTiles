---
kind: decision
id: ADR-0012
title: "Two hooks, six helper files, one hook call in the template"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Two hooks, six helper files, one hook call in the template

The old calculator had 40 hook files and 37 contract files for one flow. The
new one has two public hooks and six helper files grouped by area. Two sibling
organisms cannot import each other, so `BranchTemplate` calls
`useQuestionBoard` once and passes props down. A context provider was rejected:
it is the shape the old code grew into.

## Consequences

A hook that grows past the function limits is split inside its own folder, with
no new public hook. A gate caps the helper folder at 10 files.
