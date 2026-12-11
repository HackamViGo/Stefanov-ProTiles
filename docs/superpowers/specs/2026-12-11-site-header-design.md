# Site header and mobile menu — design

Status: **DRAFT, collecting owner input. Not approved. Do not plan or build
from this file yet.**
Source: brainstorming with the owner on the dev server, 2026-12-11. He
marked the header while reviewing `<home>`; the header is the same on every
page, so these items moved out of
[the home draft](2026-12-11-home-design.md) at his request: "Което не е за
/home го махай от плана и го сложи в друга чернова някъде."

## Task

1. Page: every page (the site header, `SiteHeader`).
2. Where: header actions (right side), mobile menu.
3. Viewport: both, mobile first (`PLAN.md`).
4. Type: behaviour change, layout.
5. Now: header right side holds the `ThemeMenu` icon and „Заяви оглед“ →
   `/contacts`.
6. Target: the sections below.
7. Reference: owner marks on the dev server, 2026-12-11; decisions of
   2026-12-08 and 2026-12-09.
8. Done when: (written by the lead when the spec is approved).
9. Out of scope: (to be filled when he finishes).
10. Priority: not set; `<home>` comes first (`PLAN.md`, "2. Home").
11. Already decided: CONFLICT with the header button of 2026-12-08 (former
    GitHub issue #77). The 2026-12-11 marks replace it. See "Replaces".
12. Copy: none new beyond the masked phone.
13. Docs affected: `docs/reference/contacts-spec.md` `K2-4` (the call button
    is reused); `GLOSSARY.md` if the header call button gets a name of its
    own; `content/site/navigation.json`.
14. Open: see the last section.

## Header actions (owner marks 1–2, 2026-12-11)

| # | Place | Now | Target | Link |
|---|---|---|---|---|
| 1 | Header, primary button | „Заяви оглед“ → `/contacts` | unchanged | `/contacts` |
| 2 | Header, theme icon spot | `ThemeMenu` icon | the masked phone `+359 89X XXX XXX`; a click does what the call `ContactButton` does on `<contacts>` (`K2-4`: `tel:` on mobile, number bubble on desktop). The `ThemeMenu` moves elsewhere (open) | call |

### Decided 2026-12-11 (mockup `.scratch/mockups/header-theme.html`, option A)

- The `ThemeMenu` leaves the desktop header and goes to the footer. On
  mobile it stays inside the menu drawer, as today. Owner: "харесва ми идеята
  за A".
- Desktop header right side: the phone button, then „Заяви оглед“. The phone
  button is an outlined pill (like the secondary button) with a gold handset
  icon and `+359 89X XXX XXX`; a click opens a small bubble under it with the
  full number; outside click or Esc closes it (`K2-4`). Owner: "Харесва ми и
  като дизайн на бутоните".
- Mobile header right side: a round handset button (`tel:` link) and
  „Заяви оглед“. The tagline is hidden on mobile, as today.

### Replaces (decision of 2026-12-08)

| Place | 2026-12-08 | 2026-12-11 (holds) |
|---|---|---|
| Header | „Изчисли цена“ → `/calculator` (on calculator pages „Виж цените“ → `/price-list`) | „Заяви оглед“ → `/contacts`, plus the masked phone |

## Earlier decisions still standing (2026-12-08 / 2026-12-09)

- On calculator subpages the header is hidden on mobile and stays on
  desktop. A small menu button is acceptable there.
- Mobile menu: the ☰ button left of the logo. It peeks twice only, at about
  15 s and 45 s, and only while the user scrolls or moves.

## Open

Each item has the lead's default.

- **Header button on calculator pages:** on 2026-12-08 it was „Виж цените“
  there. Default: „Заяви оглед“ on every page, as marked on 2026-12-11.
- **Mobile menu button (☰):** placement and how it opens. Under discussion
  with a mockup (`.scratch/mockups/header-menu.html`). Default: the
  2026-12-09 decision, ☰ left of the logo.
