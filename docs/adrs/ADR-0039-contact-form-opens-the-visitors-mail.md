---
kind: decision
id: ADR-0039
title: "The contact form opens the visitor's mail instead of sending"
status: active
created: 2026-12-15
updated: 2026-12-15
owner: human
---

## The contact form opens the visitor's mail instead of sending

The plan to deliver the contacts form through Netlify Forms after the domain
move is replaced (`K3-1`, `K3-3`).

The owner decided on 2026-12-15: the submit button, after valid input and a
permission dialog, opens Gmail web compose (fine pointer) or a `mailto:` link
(coarse pointer) with the whole message filled in. The mailbox comes from the
optional env `NEXT_PUBLIC_CONTACT_EMAIL`.

## Why

- The site stores nothing and runs no server for the form: no personal data on
  our side, no spam filter, no form provider.
- The visitor sees the message and sends it with one click.

## Consequences

- Without the env, a valid submit shows the existing "not available" notice
  (`K3-2`).
- Mail to `@protiles.bg` is not delivered until that mailbox exists (the MX
  record points to Netlify), so the env must hold a working address.
- The e2e for the mail flow needs `NEXT_PUBLIC_CONTACT_EMAIL` in the
  `next start` shell and skips without it, as the phone tests do
  (`ADR-0019`). CI does not set it, so CI keeps running the "not available"
  path.
