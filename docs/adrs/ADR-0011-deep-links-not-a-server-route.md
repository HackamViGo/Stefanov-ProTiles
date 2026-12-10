---
kind: decision
id: ADR-0011
title: "Deep links instead of a server route for delivery"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Deep links instead of a server route for delivery

There is no webhook or mail service yet, and the site has no real domain. The
visitor sends the message from their own app through `wa.me`, `viber://` or
`tel:`. The calculator hands its summary to `<contacts>` through one
`localStorage` key. `<contacts>` stays a standalone page and reads that key
through a shared contract, never through calculator code.

## Consequences

Nothing is sent, stored or confirmed by the site. A contact form that does not
send is accepted until the domain move. Email and a webhook come later.
