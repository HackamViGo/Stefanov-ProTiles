---
kind: standard
id: calculator-contact-channels
title: Calculator final screen — contact channel links
status: active
created: 2026-11-08
updated: 2026-11-15
owner: human
related:
  - ../../ARCHITECTURE.md
  - ../../src/logic/contacts/readPublicContact.ts
  - STATE.md
---

## Calculator final screen — contact channel links

Research for **T10** (Q9): how to open WhatsApp, Viber, and phone from the
calculator final screen with a server-trusted summary. Email is deferred until a
business domain exists.

## Design constraints (repo)

- URL builders and summary formatting live in **`src/contracts/`** (pure, no
  React).
- Channel labels and button copy live in **`content/`** JSON (not TSX).
- Public phone (and later email) from env: `NEXT_PUBLIC_CONTACT_PHONE`,
  `NEXT_PUBLIC_CONTACT_EMAIL` — see `readPublicContact.ts` and
  `docs/runbooks/setup.md`.
- No backend required for v1: user sends the message in the messenger; inquiry
  form remains the structured path via `/contacts` hand-off.

## WhatsApp — official click to chat

**Source:**
[WhatsApp Help Center — How to use click to chat](https://faq.whatsapp.com/5913398998672934)

| Use case                    | URL pattern                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| Open chat with a number     | `https://wa.me/<digits>` — full international number, **no** `+`, `0`, brackets, or dashes |
| Pre-filled message          | `https://wa.me/<digits>?text=<urlencodedtext>`                                             |
| Message only (pick contact) | `https://wa.me/?text=<urlencodedtext>`                                                     |

### Implementation notes

- Build `text` with `encodeURIComponent(summaryBg)` in the browser or when
  assembling href in a client hook.
- Summary should match server recompute output (same strings as inquiry append),
  not the raw client total.
- Works on mobile and WhatsApp Web when the number has WhatsApp.

**Example (US doc style):**
`https://wa.me/1XXXXXXXXXX?text=I'm%20interested%20in%20your%20car%20for%20sale`

For Bulgaria: country code `359`, digits only after that (e.g. `359XXXXXXXXX`).

## Phone call

**Pattern:** `tel:+<E.164>` — standard HTML; use env phone normalized to E.164
with leading `+` in the href.

No pre-filled message; optional `tel:` next to WA/Viber per owner preference.

## Viber — personal number (no bot)

Official
[Viber Developers — Deep links](https://developers.viber.com/docs/tools/deep-links/)
documents **business bots** only:

- `viber://pa?chatURI=<URI>`
- Optional `&text=<Your Text>` (appears in compose field; user can edit)
- `&context=<string>` for bot analytics (not visible to user)

These schemes do **not** cover arbitrary mobile numbers for 1:1 human support.

**Widely used pattern for personal accounts** (documented by third parties, not
in the bot deep-link page):

```text
viber://chat?number=%2B<international_digits>
```

- Plus sign must be URL-encoded as `%2B`.
- Opens the Viber app on phone when installed; **often fails in a desktop
  browser tab** without Viber Desktop.
- Alternative: `viber://add?number=%2B…` (add contact — worse UX for “write
  now”).

**Recommended fallback when `viber://` does not open**

1. `navigator.clipboard.writeText(summary)` (with permission / secure context).
2. Show the public number in plain text and short copy: paste the summary in
   Viber manually.
3. Optionally still attempt `viber://chat` on `click` for mobile.

**If the business later registers a Viber bot:** switch to
`viber://pa?chatURI=…&text=…` and keep the same encoded summary.

## Email

Hidden until `NEXT_PUBLIC_CONTACT_EMAIL` is a business address. Use `mailto:`
with optional `?body=` (length limits vary by client); not in v1 final chooser.

## Photos (Q21) — relation to channels

v1: no server upload. “Attach photos” should reuse the **same channel module**:
e.g. open WhatsApp with summary + extra hint to send images in chat, or
clipboard + manual send. Wire-ready UI; behavior toggled by config when T10
lands.

## Device QA checklist

Channel URL builders are implemented in contracts (`contactChannelUrls` /
related) and wired from the calculator final screen. Re-check on devices when
changing channel copy or URL builders:

- [x] iOS Safari — `wa.me` with prefilled text (shipped; re-verify after
      URL-builder changes)
- [x] Android Chrome — same
- [x] iOS — Viber scheme or clipboard fallback
- [x] Android — Viber scheme or clipboard fallback
- [x] Desktop Chrome — WA Web; Viber fallback (number + clipboard)
- [x] `tel:` on real device

Automated coverage: contract/logic tests around channel URL helpers; e2e smoke
via `pnpm run check` / `pnpm run test:e2e` when UI changes.

## Security and privacy

- Only **public** env-configured numbers in links.
- Summary must not include secrets; it is user-visible in the messenger.
- Clipboard write requires user gesture (button click).
