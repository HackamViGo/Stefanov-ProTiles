# Site header: rules

The site header is shared by every page. Its rules live here until the
spec-ids check reads a site-shell spec of its own (`ADR-0031`). Design:
`docs/superpowers/pages/header/design.md`.

- `C13-1` Desktop header (from 1024 px), right side: the call pill, then
  „Заявете оглед“ → `/contacts`, on every page. The call pill is an outlined
  pill with a gold handset icon and the masked phone `+359 89X XXX XXX`. From
  1024 to 1199 px it is a round handset button with the same bubble, so
  „Заявете оглед“ stays on screen; its accessible name is „Обадете се, +359 89X
  XXX XXX“ at every width. The `ThemeMenu` is not in the header.
- `C13-2` The call pill is the call `ContactButton` of `K2-4`: a click opens
  the bubble with `0894 235 435`; an outside click or Esc closes it; with a
  coarse pointer it is a `tel:+359894235435` link. The round handset
  (`C13-1`, `C13-3`) follows the same rule: a `tel:` link on a coarse
  pointer, a button with the bubble on a fine one. The pill look is the
  shared `contact-button--pill` class, also used on the contacts form
  (`K2-6`). The masked text and the
  link come from env `NEXT_PUBLIC_CONTACT_PHONE`. Without a phone in env the
  header shows no call control.
- `C13-3` Mobile header (below 1024 px), one row left to right: ☰, logo mark,
  „STEFANOV“, a round handset `tel:` link labelled „Обадете се“, „Заяви
  оглед“. The row never wraps or overlaps. From 360 px up there are at least
  8 px between the name and the buttons; below 360 px the name is hidden.
  Sizes grow smoothly from 360 px (compact) to 400 px (full) and stay full up
  to 1023 px: side padding 10→14 px, gap 6→8 px, ☰ width 32→40 px, handset
  38→42 px, „Заявете оглед“ height 40→42 px and side padding 12→16 px, logo
  mark 34→38 px.
- `C13-4` The `ThemeMenu` is in the footer at every width and in the mobile
  menu drawer.
- `C13-5` On mobile, a tap on ☰, a tap on the left edge strip and a swipe from
  the left screen edge all open the menu drawer from the left. The strip
  (`.mobile-nav-edge`, `--mobile-edge-width` = 18 to 36 px, full height under
  the header, a thin gold accent bar) shows below 1024 px. The page content
  (`main` and the footer) has a left inset of the same width, so the strip
  never covers a tappable control; the header is above the strip and is not
  shifted.
- `C13-6` About 5 s after the first page of a visit opens, the closed drawer
  peeks in by 6–7% of the screen width and slides back (the strip stays). Once per visit (the
  browser session), not again on the next page. Never with reduced motion,
  never while the drawer is open, and not after the visitor has opened the
  drawer once.
- `C13-7` The open menu drawer and its backdrop start under the header, never
  over it: ☰, the logo mark, the call button and „Заявете оглед“ stay visible
  and tappable, and ☰ closes the drawer again.
