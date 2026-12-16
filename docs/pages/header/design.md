# Site header and mobile menu — design

Approved by the owner: 2026-12-11 ("Така е супер"). The open items below
take their defaults unless he says otherwise. Planning and building are done
by another agent, when he says so.
Source: brainstorming with the owner on the dev server, 2026-12-11. He
marked the header while reviewing `<home>`; the header is the same on every
page, so these items moved out of
[the home draft](../home/design.md) at his request: "Което не е за
/home го махай от плана и го сложи в друга чернова някъде."

## Task

1. Page: every page (the site header, `SiteHeader`).
2. Where: header actions (right side), mobile menu.
3. Viewport: both, mobile first (`PLAN.md`).
4. Type: behaviour change, layout.
5. Now: header right side holds the `ThemeMenu` icon and „Заявете оглед“ →
   `/contacts`.
6. Target: the sections below.
7. Reference: owner marks on the dev server, 2026-12-11; decisions of
   2026-12-08 and 2026-12-09.
8. Done when:
   - Screenshots at 360, 375, 400 and 1280 px: the mobile row (☰, logo,
     name, handset, „Заявете оглед“) is on one line with at least 8 px between
     the name and the buttons; at 320 px the name is hidden and nothing
     overlaps; desktop is unchanged apart from the right side.
   - Desktop: a click on the phone pill opens the bubble with the full
     number; outside click and Esc close it. Mobile: the handset is a `tel:`
     link. Same behaviour as `K2-4` on `<contacts>`.
   - The `ThemeMenu` is in the footer and in the mobile drawer, not in the
     desktop header.
   - Mobile: ☰ and a swipe from the left edge both open the drawer. About
     5 s after the first page of a visit opens, the closed drawer peeks
     6–7% in and slides back; not again on the next page; never with
     reduced motion or an open drawer.
   - Calculator subpages on mobile keep their current header behaviour.
9. Out of scope: the nav links and their order, the logo, the desktop
   layout left of the actions, everything in the footer except adding the
   `ThemeMenu`, every page body.
10. Priority: can be built in parallel with the `<home>` brainstorming (owner,
    2026-12-11).
11. Already decided: CONFLICT with the header button of 2026-12-08 (former
    GitHub issue #77). The 2026-12-11 marks replace it. See "Replaces".
12. Copy: none new beyond the masked phone.
13. Docs affected: `docs/pages/contacts/rules.md` `K2-4` (the call button
    is reused); `GLOSSARY.md` if the header call button gets a name of its
    own; `content/site/navigation.json`.
14. Open: see the last section.

## Header actions (owner marks 1–2, 2026-12-11)

| #   | Place                   | Now                           | Target                                                                                                                                                                                                         | Link        |
| --- | ----------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 1   | Header, primary button  | „Заявете оглед“ → `/contacts` | unchanged                                                                                                                                                                                                      | `/contacts` |
| 2   | Header, theme icon spot | `ThemeMenu` icon              | the masked phone `+359 89X XXX XXX`; a click does what the call `ContactButton` does on `<contacts>` (`K2-4`: `tel:` on mobile, number bubble on desktop). The `ThemeMenu` moves to the footer (decided below) | call        |

### Decided 2026-12-11 (mockup `.scratch/mockups/header-theme.html`, option A)

- The `ThemeMenu` leaves the desktop header and goes to the footer. On
  mobile it stays inside the menu drawer, as today. Owner: "харесва ми идеята
  за A".
- Desktop header right side: the phone button, then „Заявете оглед“. The phone
  button is an outlined pill (like the secondary button) with a gold handset
  icon and `+359 89X XXX XXX`; a click opens a small bubble under it with the
  full number; outside click or Esc closes it (`K2-4`). Owner: "Харесва ми и
  като дизайн на бутоните".
- Mobile header right side: a round handset button (`tel:` link) and
  „Заявете оглед“. The tagline is hidden on mobile, as today.

### Mobile header size (decided 2026-12-11, mockup `.scratch/mockups/header-menu.html`)

Owner: "при по-големи телефони, по голям header, при по малките, по малък
сбит който се събира ... Декстопа ... остава както си е сега фиксиран."

- Mobile row, left to right: ☰, logo mark, „STEFANOV“, round handset
  button, „Заявете оглед“. All on one line, never wrapping or overlapping.
- The row scales with the screen width. Between 360 px and 400 px every size
  grows smoothly (fluid sizing, e.g. CSS `clamp()`); from 400 px up to the
  desktop breakpoint it stays at the full size.

  | Size              | 360 px (compact)               | 400 px and wider (full)        |
  | ----------------- | ------------------------------ | ------------------------------ |
  | Side padding      | 10 px                          | 14 px                          |
  | Gap between items | 6 px                           | 8 px                           |
  | ☰ button         | 32 px wide                     | 40 px wide                     |
  | Handset button    | 38 px                          | 42 px                          |
  | „Заявете оглед“   | 40 px high, 12 px side padding | 42 px high, 16 px side padding |
  | Logo mark         | 34 px                          | 38 px                          |

- Why: in the mockup, the full sizes do not fit at 375 px (the name touches
  the buttons) or at 360 px (it runs 16 px under them); the compact sizes
  leave 22 px at 360 px.
- Below 360 px (rare, older small phones): the name „STEFANOV“ hides and the
  logo mark stays. Lead's call, so the row still fits.
- At least 8 px between the name and the buttons at every width; this is
  what "fits" means for the check.
- Touch targets stay at least 32 px, aiming for 44 px where room allows
  (`DESIGN-SYSTEM.md`).
- Desktop: unchanged, fixed as today.
- Placement of ☰: left, before the logo, as decided on 2026-12-09 (mockup
  variant 1). The menu drawer opens from the left.

### Opening the mobile menu (decided 2026-12-11)

Owner: "Надникването го върни, веднъж някъде около 5 сек след отваряне на
някоя страница. плавно 6-7% навътре. И плавно се прибира. (все пак още
остава отварянето със слайд."

- Two ways to open: a tap on ☰, and a swipe from the left screen edge
  (kept from today: `useMobileNavEdgeGesture`, the edge strip
  `mobile-nav-edge`; the strip stays invisible).
- Peek: about 5 s after a page opens, the closed drawer slides in smoothly by
  6–7% of the screen width, then slides back smoothly. Once per visit, not
  on every page (lead's call, so it does not nag; see Open). The existing
  `mobile-nav-drawer--peek` style is reused where it fits.
- No peek when the drawer is already open, or when the user has asked for
  reduced motion (`prefers-reduced-motion`; the CSS already handles it).
- No scroll condition: the 2026-12-09 "only while the user scrolls" is
  replaced by the 5 s timer.

### Replaces (decision of 2026-12-08)

| Place  | 2026-12-08                                                                        | 2026-12-11 (holds)                                   |
| ------ | --------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Header | „Изчисли цена“ → `/calculator` (on calculator pages „Виж цените“ → `/price-list`) | „Заявете оглед“ → `/contacts`, plus the masked phone |

## Earlier decisions still standing (2026-12-08 / 2026-12-09)

- On calculator subpages the header is hidden on mobile and stays on
  desktop. A small menu button is acceptable there.
- Mobile menu: the ☰ button left of the logo (now detailed in "Mobile
  header size" above). Its peek is replaced by "Opening the mobile menu"
  above. Today the drawer opens only from an invisible 23 px edge strip
  (`mobile-nav-edge`); the visible ☰ is added and the strip stays.

## Open

Each item has the lead's default.

- **Header button on calculator pages:** on 2026-12-08 it was „Виж цените“
  there. Default: „Заявете оглед“ on every page, as marked on 2026-12-11.
- **☰ left or right:** the owner chose the compact size but did not name
  variant 1 or 2 explicitly. Default: left (his decision of 2026-12-09).
- **Peek, once per visit or once per page:** his words allow both
  ("веднъж ... след отваряне на някоя страница"). Default: once per visit.
