---
kind: index
id: checklist
title: "Open questions"
status: draft
created: 2026-11-04
updated: 2026-11-04
owner: human
related:
  - ../superpowers/plans/2026-11-04-remaining-marketing-routes.md
---

# Open questions

A star marks a recommendation brought with the question. A star is not a decision.

## Decided

- **0.4** A. Placeholder testimonials stay visible in production.
- **0.6** A. Scripts are `.ts` and Node runs them directly.
- **A1** Placeholder project photos are in `public/media`. Original photos come after the look and the behavior are ready.
- **A2** No before/after pairs were in the source. The same `public/media` files are the placeholders.
- **A3** The mark is `src/theme/brand.css`.
- **A4** A. The full price list is `content/list-of-prices.json`.
- **A6** A. EUR only.
- **A7** A. Prices include VAT.
- **A8** A. The price is labor.
- **A10** Varna and 20 km around it.
- **A11** A. Bulgarian only.
- **A12** B. Phone plus Viber or WhatsApp.
- **D1** A. Hosting is Vercel.
- **D5** `/design` exists only in dev.
- **D7** No Figma.
- **D8** WCAG 2.2 AA is required.

## Still open

- **0.5 Watcher.** Deferred. Too early.
- **A5 How a price is shown.** The answer was "hybrid". The options were: A) fixed. B) from–to. C) "from X €/m²" plus a note "after a site visit".
- **A9 Facts.** Deferred until the site is ready. Years of experience, Germany (where, how long), standards (DIN 18352?), certificates.
- **D2 Domain.** Chosen when the project is deployed on Vercel.
- **D4** Dev, preview, and prod come after D2.
- **D6** Route screenshots in the browser come when the UI is ready.

## B. Calculator

Deferred until the other pages are ready.

- **B1** Recommended: a quick mode (m²) and a bathroom mode (dimensions). The other options were not written.
- **B2 Extra factors.** Demolition, leveling, waterproofing, large format, diagonal laying, tiles to the ceiling, profiles, silicone, haul-away, other.
- **B3 Minimum order or transport.** A) None. B) A minimum sum. C) A fee outside Varna.
- **B4** Recommended: on screen, plus print or PDF through print styles. The other options were not written.
- **B5** Recommended: the state is in the URL, checked with Zod. The other options were not written.
- **B6** Recommended line: "Indicative price. The final offer follows a site visit."

## C. Form, data, GDPR

Deferred until the calculator is ready.

- **C1** Fields. Not listed.
- **C2** Recommended: no photo attachments in the MVP.
- **C3** Recommended: email only, through nodemailer.
- **C4** Recommended: an automatic confirmation.
- **C5 SMTP.** A) Gmail. B) The host. C) Brevo, Postmark, or SES. D) Recommend one.
- **C6** Recommended: a honeypot, a request limit, and Turnstile.
- **C7** Recommended: analytics without cookies.
- **C8** Company details: registration number and registered office.

## E. People and process

- **E1** Team.
- **E2** AI tools: Claude Code, Cursor, Cline, Copilot.
- **E3** Recommended: trunk-based.
- **E4** Who accepts the result.
- **E5** Deadline.
- **E6** Recommended: a master plan plus staged documents.
