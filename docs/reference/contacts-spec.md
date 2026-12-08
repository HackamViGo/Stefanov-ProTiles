---
kind: standard
id: contacts-spec
title: "Contacts page specification"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Contacts page specification

Contract for `<contacts>`, the second page rebuilt after the reset. Rule IDs
start with `K`. Tests cite them as `// spec: K2-1`. The hand-off payload is
defined in `SPEC.md` (`C9.2-3`).

## 1. Role

- `K1-1` The page stands alone. It works with or without the calculator and
  keeps working if the calculator is deleted.
- `K1-2` The page imports no calculator math. It reads the stored hand-off
  through the shared handoff contract in `src/contracts/handoff/`.

## 2. Content

- `K2-1` The details block shows the phone and the email from
  `contacts.json`, and a line that the service area is Varna and up to 30 km.
- `K2-2` The form has these fields: name (required), phone (required), email
  (optional), service (a select from `serviceCategories`, optional), location
  (optional), message (a text area) and consent (a checkbox, required).
- `K2-3` Validation runs on submit. Required fields that are empty show an
  error at the field.

## 3. Submit

- `K3-1` The form sends nothing. There is no network request and no webhook.
- `K3-2` After valid input, submit shows a message that sending is not
  working at the moment. The text is `submitUnavailableBg` in `contacts.json`.
- `K3-3` Turning on real delivery is a later task, after the domain move.

## 4. Hand-off from the calculator

- `K4-1` After mount the page reads `calc:handoff`. It uses the stored value
  only when it exists, is fresh (7 days from `savedAt`) and has a valid shape.
  Otherwise it renders the plain page and shows no error.
- `K4-2` With a valid hand-off the message field is prefilled with the
  summary text (lines and total) and the service select is preselected from
  `service`. The visitor can edit both.
- `K4-3` With a valid hand-off the page also shows the `SummaryBoard`
  read-only, built from the stored payload. It does not recompute anything.
- `K4-4` On desktop the board sits beside the form. On mobile it sits above
  the form, collapsed behind „Виж детайлите (n)“.
- `K4-5` The board shows the same lines and the same total as the calculator's
  final screen (`C8-13`).
- `K4-6` Deep links, when added, send the text of the message field. They do
  not send the stored payload.

## 5. Copy

- `K5-1` All page text lives in `contacts.json`. The summary data does not.
- `K5-2` The existing `handoff` copy block stays in `contacts.json`.

## 6. Tests

- `K6-1` A form test covers required fields and the unavailable message.
- `K6-2` A hand-off test covers a valid payload, an expired payload and an
  invalid payload.

## 7. Enforcement map

A rule is checked by a test that cites its ID, unless it is listed here.

- gate: `K1-2`.
- manual: `K1-1`, `K3-3`, `K4-4`, `K4-5`, `K4-6`, `K5-1`, `K5-2`, `K6-1`,
  `K6-2`.
