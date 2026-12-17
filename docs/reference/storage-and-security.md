---
kind: standard
id: reference-storage-security
title: "Storage and security (reference)"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Storage and security (reference)

Verified against code on 2026-12-17.

## Browser storage

The site uses no cookies. It uses four localStorage keys:

- `stefanov-theme`: the theme choice (`useThemeChoice.ts`).
- `contact:profile`: the name and phone remembered for 30 days.
- `calc:progress:<branch>`: calculator progress, 30-day TTL.
- `calc:handoff`: the calculation handed to the contact form, 30-day TTL.

The privacy policy does not yet describe localStorage (known gap).

## Contact data

- `NEXT_PUBLIC_CONTACT_PHONE` and `NEXT_PUBLIC_CONTACT_EMAIL` are read on the
  server, per request (`src/logic/shared/readPublicContact.ts`).
- `readPublicContact.ts` only trims the value. A phone that is not a valid
  Bulgarian number throws in `src/contracts/contacts/contactChannels.ts:72-78`,
  when the masked phone is formatted (`formatMaskedPhone`).
- The site does not send messages. A valid submit opens the visitor's mail
  client (ADR-0039).

## Headers and CSP

- Headers and `allowedDevOrigins` are set in `next.config.ts`.
- The Content Security Policy is built in `buildContentSecurityPolicy.ts`.
- There is one `dangerouslySetInnerHTML` in the codebase.
- No dependency approvals in the ruleset (`.github/rulesets/main.json:16`).

## Redirects

- `/home` is a permanent redirect to `/` (`next.config.ts:22`).
- The calculator hub redirects are `permanent: false` (temporary, HTTP 307).
