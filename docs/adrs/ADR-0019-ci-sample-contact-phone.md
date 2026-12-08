---
kind: decision
id: ADR-0019
title: "CI sets a sample contact phone for the contacts e2e"
status: active
created: 2026-12-08
updated: 2026-12-08
owner: human
---

## CI sets a sample contact phone for the contacts e2e

The `check` job in `.github/workflows/quality-gate.yml` sets
`NEXT_PUBLIC_CONTACT_PHONE` to the owner's public number `0894235435`. The
`<contacts>` page reads the variable per request (`force-dynamic`), so the
call-button and desktop-bubble e2e (`K2-4`, `K2-5`) run in CI.

## Why

Without a phone the page hides its channels (`K2-1`, `C9.3-5`) and the
call-button e2e has nothing to test. The number is already public on the
site, so it is not a secret.

## Consequences

- The `test.skip` guard in `tests/e2e/contacts-smoke.spec.ts` stays: CI has
  the variable and runs the tests, while a local run without it skips them
  instead of failing.
- Production and Preview still take the value from the Vercel environment.
