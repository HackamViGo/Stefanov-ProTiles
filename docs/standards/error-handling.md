---
kind: standard
id: error-handling
title: "Error handling"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["src/**", "scripts/**", "tests/**"]
related:
  - tsdoc.md
  - ../../UI-LOGIC-DATA.md
  - ../decisions/ADR-0003-src-layer-architecture.md
---

## Error handling

A function that can throw documents each error with `@throws`, one entry per
error. The tag rules are in `tsdoc.md`.

Field checks and sending for an inquiry live in `src/logic/contacts/`. Personal
data and webhook delivery live there. An atom, a molecule, an organism, and a
template do not hold them.

`src/app/api/inquiry/route.ts` is a door to that logic. It contains no rules.

## Inquiry API status codes (Logic)

| Status | Message             | When                                                         |
| ------ | ------------------- | ------------------------------------------------------------ |
| 400    | `validation_failed` | Required fields fail schema / consent rules                  |
| 502    | `delivery_failed`   | HTTPS webhook POST failed (non-OK response or network error) |
| 503    | `not_configured`    | `INQUIRY_WEBHOOK_URL` missing or empty                       |
| 504    | `delivery_timeout`  | Webhook POST timed out                                       |

Successful accept returns **200** with `accepted` (honeypot bots may also get a
success-shaped response without delivery).

Visitor copy for API outcomes lives in `content/contacts/contacts.json` (`form`
keys) and maps in `contracts/contacts/mapInquiryFormErrorMessage.ts`. Do not
invent parallel status maps outside Logic.

## Inquiry server logging

`logInquiryServerEvent` (`src/logic/contacts/`) writes **one** `console.error`
line per failed configuration or delivery outcome: machine `code` and
`httpStatus` only — no webhook URL, visitor email, phone, or message body.
Owner observability: Vercel function logs filtered by `[inquiry]`.
