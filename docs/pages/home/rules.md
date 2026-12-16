# Home: rules

The `<home>` rules live here for the same reason as section 13 (`ADR-0031`).
Design: `docs/superpowers/pages/home/design.md`.

- `C14-1` Section order on every viewport: hero, trust strip, services,
  process, final CTA block, then one projects-and-reviews section (covers
  first, reviews second; one column on mobile).
- `C14-2` At 360 px width `<home>` never scrolls sideways.
- `C14-3` Hero heading: line 1, then line 2 split into a plain part and an
  italic part; only the italic part is set in `<em>`.
- `C14-4` Trust strip: three points in the fixed order 01, 02, 03; each text
  is two lines from Data, and no line ever wraps. From 861 px the number sits
  beside the text; from 751 px to 860 px it sits above the title; at 750 px
  and below the points stack (owner, 2026-12-13).
- `C14-5` The service cards on `<home>` and `<services>` show the same short
  text, the `summary` in `services.json`; the old longer texts are gone (owner,
  2026-12-13).
- `C14-6` Each process step shows an icon and the label „Стъпка N“ (word
  from Data, number from its position). A dashed, slightly winding line joins
  the steps.
- `C14-7` Final CTA block: the heading ends in an italic gold part; no text
  line under the heading; the two buttons have the same size, side by side on
  desktop, one above the other on mobile.
- `C14-8` Reviews marked `sample` show only on dev (`NODE_ENV` development)
  and on Vercel preview (`VERCEL_ENV` preview); everywhere else they are
  dropped (`ADR-0034`). With no review left, the reviews box is not rendered
  and the covers take the full width. The reviews have no heading.
- `C14-9` The first three reviews slide up from below once, when the box
  first enters the screen. Nothing scrolls by itself afterwards; the visitor
  scrolls the rest inside the box. With reduced motion nothing moves.
- `C14-10` Project covers slide left and right: arrows on the cover from
  751 px, swipe on touch. Each arrow takes a click up to 1.5rem around its
  circle, so a near miss does not open the slide link. The covers form a
  loop: after the last cover the first one slides in from the right, in the
  same direction as the other steps, and before the first comes the last
  (owner, 2026-12-13).
- `C14-11` Icons come from one set in `public/media/icons/`. Every icon is an
  SVG mask filled with `currentcolor`, so it takes the colour of the surface it
  sits on. There are no picture icons and no theme-specific files.
- `C14-12` `<home>` copy is the final text of the design spec, verbatim, and
  lives only in `content/` JSON.
- `C14-13` Home animations are the three kinds: heading slide-up, gold
  underline and button shine. With reduced motion nothing moves.
- `C14-14` On every page, two or more pill buttons side by side have the same
  size (`.button-row`, DESIGN-SYSTEM.md "Button row"); stacked on mobile, they
  keep one width too (owner, 2026-12-13).
