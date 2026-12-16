---
kind: standard
id: contacts-spec
title: "Contacts page specification"
status: active
created: 2026-12-07
updated: 2026-12-16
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

- `K2-1` The page has no details block. The phone is reached only through
  the call `ContactButton` in the form's submit row (`K2-6`), whose number
  comes from env `NEXT_PUBLIC_CONTACT_PHONE` (value `0894235435`); its label
  stays in `contacts.json`. A missing phone hides the button. The service-area
  line is not shown on this page (owner, 2026-12-11).
- `K2-2` The form has these fields: name (required), phone (required), email
  (optional), service (a select from `serviceCategories`, optional), location
  (optional), message (a text area) and consent (a checkbox, required).
- `K2-3` Validation runs on submit. Required fields that are empty show an
  error at the field.
- `K2-4` The phone is one `ContactButton` of kind `call`: a handset icon and
  „Обадете се“ in one button. On mobile it is a `tel:+359894235435` link that
  opens the dialer. On desktop a click opens a small bubble with the number
  `0894 235 435`. The bubble closes on an outside click or Esc. The icon-only
  variant (a round handset, no label) follows the same rule: a `tel:` link on
  a coarse pointer, a button with the bubble on a fine one; it never navigates
  on a desktop. The env holds
  `0894235435`; code builds the link and the display form from it. The site
  header reuses this call button with the masked number (`C13-2`).
- `K2-5` The email button `ContactButton` of kind `mail` („Пишете ни“) is
  not shown for now (owner, 2026-12-11). When it returns: on desktop a click
  opens Gmail web compose in a new tab with the address filled in; on mobile
  it is a `mailto:` link.
- `K2-6` The form's submit row holds „Изпратете запитване“ (`submitLabel`) and,
  beside it, the same call `ContactButton` as `K2-4`, looking like the
  header's call pill (`C13-2`): the masked number `+359 89X XXX XXX` as the
  label, „Обадете се, <masked number>“ as the accessible name, the shared
  `contact-button--pill` class. The full number shows on tap or click.
  Submit comes first.
  In one line sit the call pill and the quick-calc pill
  („Бърза калкулация“ → `/calculator`, the same outlined pill look, no icon,
  the text never wraps), on phone and on desktop. Below 1024 px the pills are
  on the row after the submit button, centered under it with equal free space
  left and right. From 1024 px up the submit button and both pills share one
  row, centered as a group (owner, 2026-12-16). Below 1024 px, when the row is
  narrower than 384 px (a container query on the row) both full pills do not
  fit: the call pill collapses to the round 48 px handset, same bubble and
  same `K2-4` behaviour, its accessible name unchanged; from 384 px up the full
  masked pill shows. The number bubble opens in the flow under the call pill,
  centered on it, so it never covers the quick-calc pill. Without a phone in
  env the call pill is not shown.
- `K2-7` On a coarse pointer the call pill is a real `tel:` link (the dialer
  opens with the number typed in); on a fine pointer it shows the bubble. A
  web page cannot place the call itself: the visitor still presses the call
  button of the dialer. The header button follows the same rule (`C13-2`).

## 3. Submit

- `K3-1` The submit button sends nothing and the site stores nothing: no
  network request, no webhook, no Netlify Forms (that plan is superseded,
  `ADR-0039`). After valid input (`K2-3`) a permission dialog asks „Да отворим
  пощата Ви?“ (`DecisionDialog`, copy in the `mailDialog` block of
  `contacts.json`). It says that the mail only fills in the whole message so
  it is ready to send with one click, and that nothing is sent without the
  visitor's click. Buttons: „Отворете пощата“ and „Отказ“. Under the buttons
  a bold line: „Сайтът не съхранява имейл адреси и не възнамерява да го
  прави.“ On confirm, a fine pointer opens Gmail web compose in a new tab; a
  coarse pointer follows a `mailto:` link. Both are addressed to env
  `NEXT_PUBLIC_CONTACT_EMAIL`, with the subject `mailDialog.subjectBg` and a
  body built by `buildInquiryMailDraft`: name, phone, optional email, service,
  location, then the message field (after a hand-off it holds the calculation
  text of `K4-2`). „Отказ“ closes the dialog. The form data stays in the form.
- `K3-2` Without `NEXT_PUBLIC_CONTACT_EMAIL` a valid submit shows the message
  that sending is not working at the moment (`notConfiguredMessage` in
  `contacts.json`, key `submitUnavailableBg`) and opens no dialog.
- `K3-3` Real server-side delivery is not planned. The mailbox in env must be
  a working address (mail to `@protiles.bg` is not delivered until that
  mailbox exists).

## 4. Hand-off from the calculator

- `K4-1` After mount the page reads `calc:handoff` and the address. It uses
  the stored value only when it exists, is fresh (30 days from `savedAt`) and
  has a valid shape; otherwise it renders the plain page and shows no error.
  The mark is exactly `?from=calculator` and nothing else (set only by The
  Hook; any other query is no mark). With a valid value and the mark the
  board shows (K4-2 to K4-5), with no dialog. With a valid value and no mark a
  dialog asks „Желаете ли да довършите калкулацията, която направихте
  по-рано?“ (no separate title: the question is the dialog's heading line and
  its accessible name): „Покажете я“ works as the mark, „Без нея“
  shows the plain page and deletes nothing. The answer is not stored, so a
  reload asks again. The dialog copy is the `handoffAsk` block in
  `contacts.json`. Under the buttons a small muted note (`noteBg`) says that
  the last calculation is kept for 30 days, only in the visitor's browser and
  not on our servers, and that the information reaches us only through an
  email inquiry or a phone call.
- `K4-2` With a valid hand-off the message field is prefilled with the
  summary text (lines and total) and the service select is preselected from
  `service`. The visitor can edit both.
- `K4-3` With a valid hand-off the page also shows the `SummaryBoard`
  read-only, built from the stored payload. It does not recompute anything.
- `K4-4` On desktop the board sits to the right of the form. On mobile it sits above
  the form, collapsed into a bar with the look of the calculator's mobile
  step bar (as `OfferBar` on `main`: same band, same button style): the
  total on the left, the button „Вижте детайлите“ on the right. The label
  „Ориентировъчна цена“ is on one line, the price below it is 30 px gold serif
  and centered under the label text, the block fills the bar's height with
  padding on both sides; the button is small (13 px or less). These sizes
  apply to this bar only, not to the calculator's own bar. A click opens
  the full board below the bar as an accordion; a second click closes it,
  and the button's chevron turns. The bar is not sticky and does not scroll
  the page.
- `K4-5` The board shows the same lines and the same total as the calculator's
  final screen (`C8-13`).
- `K4-6` Deep links, when added, send the text of the message field. They do
  not send the stored payload.

## 5. Copy

- `K5-1` All page text lives in `contacts.json`. The summary data does not.
- `K5-2` The existing `handoff` copy block stays in `contacts.json`.
- `K5-3` The hand-off hero lead (`handoff.hero.lead`) is „Ще ви потърсим
  възможно най-скоро, за да уточним удобен ден и час за безплатен оглед.“
  The hand-off total label (`handoff.totalLabelBg`) is „Ориентировъчна цена“
  (`C8-16`).
- `K5-4` The `ContactButton` labels „Обадете се“ and „Пишете ни“ live in
  `contacts.json`.

## 6. Tests

- `K6-1` A form test covers required fields and the unavailable message.
- `K6-2` A hand-off test covers a valid payload, an expired payload and an
  invalid payload.
- `K6-3` The form remembers „Име“ and „Телефон“ in the visitor's browser only
  (`localStorage`, key `contact:profile`, value `{ name, phone, savedAt }`;
  nothing is sent). The next visit prefills them after mount, so the page stays
  static. The entry lives 30 days from the last edit (the same window as the
  hand-off, `isWithinCalcStorageTtl`); an expired or malformed entry is ignored
  and removed. A field the visitor has already typed in is not overwritten.
  Both fields empty removes the key. Email, location, the message and the
  consent are never stored (the message comes from the hand-off, which has its
  own 30-day storage, `K4-1`). The dialog note and the privacy policy do not
  mention this storage yet.

## 7. Enforcement map

A rule is checked by a test that cites its ID, unless it is listed here.

- gate: `K1-2`.
- manual: `K1-1`, `K2-5`, `K3-3`, `K4-5`, `K4-6`, `K5-1`, `K5-2`, `K5-3`,
  `K5-4`, `K6-1`, `K6-2`.
