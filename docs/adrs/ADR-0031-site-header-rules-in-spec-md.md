---
kind: decision
id: ADR-0031
title: "Site header rules live in SPEC.md section 13"
status: active
created: 2026-12-11
updated: 2026-12-11
owner: human
---

## Site header rules live in SPEC.md section 13

Every test cites a rule ID (`// spec: <ID>`), and the spec-ids check
(`scripts/checks/spec-ids.ts`) accepts only IDs written in `SPEC.md`,
`price-list-spec.md` or `contacts-spec.md`. The site header is on every page
and belongs to none of them. A spec file of its own would need the check to
read one more file, which is a gate edit only the owner can make.

The header rules are written in `SPEC.md` as section 13 (`C13-1` to
`C13-6`), next to the other site-wide rules of section 2. Open items and the
enforcement map move to sections 14 and 15. Nothing in the check depends on
those numbers: it finds the map by its title.

## Consequences

The header work ships with tests now, without a gate edit. `SPEC.md` holds
more than the calculator. When the owner allows a gate edit, the rules can
move to `docs/reference/site-header-spec.md` with IDs of their own; the tests
then change their `// spec:` lines.
