# Service pages — design

Status: **Approved by the owner**, 2026-12-14 („другото е ок“). Start at
`writing-plans`.
Source: brainstorming with the owner, 2026-12-13 and 2026-12-14.

## Task

1. Pages: `/services/<slug>` for bathroom, interior, exterior and stairs.
2. The copy is final (commit `93b7356`). Do not edit it.
3. What is left: the three end buttons, the image layouts, the exterior
   animation, the code cleanup.
4. Done when: every page matches the sections below on phone and desktop, no
   temporary note is left, the page never scrolls sideways, the checks pass.
5. Out of scope: typography, the phone swipe hint (idea only), the `/projects`
   galleries.

## Approaches

- **One actions block and one shared copy of the labels** (chosen): the
  buttons are built once and every service page uses them.
- Labels in each page's JSON, as today: four copies of the same strings.

## End of every page

- Heading (the gold question), then three buttons, then the `body` line.
- Buttons: „Към Калкулатора“ (to the page's `calculatorHref`), „Заявете
  оглед“, and the phone button of the header (same number, same masking, a tap
  opens the dialer; hidden when no phone is configured).
- Desktop: side by side, equal size, together as wide as the text above.
- Phone: „Към Калкулатора“ on its own row; under it „Заявете оглед“ and the
  phone, equal size. The number may be clipped at the end.
- The block spans the whole page width under the columns, as `93b7356` placed
  it. Images and animations beside the text end before the gold question.
- Remove `cta.note`, the contacts link and the projects link, in content,
  contract, parser and component.
- The „Проекти“ reference in the exterior text stays. It will point to the real
  gallery when that exists.

## Bathroom

- Desktop: as it is.
- Phone: the before/after slider goes under „...добре след 20 години.“, above
  „Основата – половината от успеха“, with the full image height (scaled to
  fit, not cropped).

## Interior

Images are in `public/media/services/interior/`. `1.avif` is not on the page
yet.

Desktop:

    text                        | 1.avif (portrait)
    ========== 2.avif (landscape, centred, no text beside it) ==========
    3.avif (portrait)           | text
    ======================== end block ========================

- The text is split about evenly between the two parts. An image beside text
  is centred on it vertically.

Phone: intro, „Работим бързо“, „Мерим, преди да почнем“; `1.avif`; „Права
основа“, „Лепило от двете страни“; `3.avif`; „Занаят в семейството“, „Какво
получавате“; `2.avif`; end block.

## Exterior

Desktop, under the intro:

    decking text                | animation
    stone image (portrait)      | natural stone text, „Какво получавате“
    ======================== end block ========================

Phone: intro, animation, decking text, image, stone text, end block.

- Stone image: `.artefacts/projects-images/20250925_131652.avif`. The three
  old exterior photos leave the page.
- Animation, approved as in `.scratch/mockups/exterior-deck.html` (generator:
  `exterior-deck-build.py`, layers: `.artefacts/animation-services/deck/`;
  all local and gitignored, so the builder copies what it needs into the repo):
  - desktop: it runs with the scrolling while the decking text passes, stays in
    view, and is finished before the natural stone part (this replaces
    „starts by itself“);
  - phone: it starts by itself, so the text follows at once;
  - a pedestal under every tile corner; from the door toward the viewer: two
    pedestal rows, a tile row, then pedestal row, tile row;
  - 3:4 crop, half the page wide on desktop, never taller than the screen;
  - with reduced motion only the final photo shows.
- The bare floor frame is `base-clean.jpg`, next to the layers: `base.jpg`
  retouched with the owner's photo of the bare floor
  (`bare-floor-source.webp`). Use it instead of `base.jpg`. The source photo
  is taken from another angle, so it cannot replace the frame itself.

## Stairs

Built in `b890b0a`; keep it. Check after the new copy and the end block move:

- desktop: the frame ends before the gold question, the stairs are laid before
  that, and they are bare on load;
- phone: the animation comes first, two screens long.
- Delete the unused `public/media/services/stairs-story.avif`.

## Code

- Images come in two variants only, landscape and portrait, the same on every
  page. The stacked third variant of exterior goes.
- Service components stop using `about-us-*` classes: their own names and
  their own CSS file (`sections.css` is over 1000 lines). About-us keeps its
  look.
- DRY and KISS: one image component, one text block, one end block; delete the
  props, fields and rules that have no user left.
