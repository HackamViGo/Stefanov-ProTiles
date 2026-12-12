# Home — design

Status: **DRAFT, collecting owner input. Not approved. Do not plan or build
from this file yet.**
Source: brainstorming with the owner on the dev server, 2026-12-11. He
marked elements on `<home>` and numbered them; his words: "Запиши всичко до
тук както съм го маркирал. После ще довърша".

Next steps, in order (the lead plans with the owner; no plan or build until
he says so):

1. He reviews the rest of `<home>` on the dev server: the projects section.
   The footer is on every page and gets its own draft.
2. Copy review: done. Every text on `<home>` that he touched is final (owner,
   2026-12-11: "Текстовете съм ги решил"). What is left is the lead's read
   of all visible text on `<home>` for builder words; see "Copy review before
   planning".
3. He settles the Open list or accepts its defaults.
4. He approves this spec; then `writing-plans`.

Mockups for this work live in `.scratch/mockups/` (gitignored, local only).

Reference images (his and the lead's) show the idea only, never the final
result. Owner, 2026-12-11: "Изображенията които съм давал са образни. Само
идеята."

Review order: section by section, top to bottom (owner, 2026-12-11).

## Task

1. Page: `<home>` (`/`) only. The header and the mobile menu are on every
   page; they live in [the site header draft](2026-12-11-site-header-design.md).
2. Where: hero, trust strip, services grid, process section, final CTA
   block, testimonials, projects section.
3. Viewport: both, mobile first (`PLAN.md`).
4. Type: behaviour change, layout, copy.
5. Now: see each item below.
6. Target: the tables below.
7. Reference: owner marks on the dev server, 2026-12-11.
8. Done when: (written by the lead when the spec is approved).
9. Out of scope: (to be filled when he finishes).
10. Priority: `PLAN.md`, "2. Home".
11. Already decided: CONFLICT with the button map of 2026-12-08 (former
    GitHub issue #77, owner comment). The 2026-12-11 marks below replace it.
    See "Replaces".
12. Copy: the owner gave drafts or directions; the agent polishes the
    Bulgarian and he approves it once.
13. Docs affected: `content/home/home-hero.json`,
    `content/home/trust-points.json`, `content/home/testimonials.json`,
    `content/services/services.json`.
14. Open: see the last section.

## Hero heading (owner, 2026-12-11, final text)

- Line 1: „Седем пъти мерим.“
- Line 2: „Лепим веднъж – завинаги.“ Only „завинаги.“ is italic; „Лепим
  веднъж – “ is plain. The code now sets the whole second line in italic,
  so line 2 is split into a plain part and an italic part.
- The dash is an en dash (–) with a space on each side.
- Hero paragraph under the heading (owner, 2026-12-11, final; replaces the
  earlier „not changed“): „Баня, под, тераса или стълбище – от керамика до
  естествен камък, във Варна и региона. Ние мислим за основата, Вие – за
  цвета на фугите.“ „Под“ stands for the interior service, so all four
  services are named.

## Buttons (owner marks 3–7)

Marks 1–2 (header) moved to the site header draft.

| # | Place | Now | Target | Link |
|---|---|---|---|---|
| 3 | Hero, primary | „Заяви оглед ↗“ → `/contacts` | „Вижте услугите“ (voice: „Вие“ form, not „Виж“) | `/services` |
| 4 | Hero, secondary | „Виж услугите“ → `/services` | „Вижте проектите ни“ (voice: „Вие“ form) | `/projects` |
| 5 | Process section | „Повече за нас ↗“ | unchanged | `/about-us` |
| 6 | Final CTA, primary | „Виж цените“ → `/price-list` | „Изчислете сега“ (owner, later the same day; replaces „Изчисли“, which was the informal „ти“ form) | `/calculator` |
| 7 | Final CTA, secondary | „Свържете се с нас ↗“ → `/contacts` | „Свържете се с нас“ (owner, later the same day; REOPENS the earlier mark „Виж цените“, so `/price-list` is no longer linked from the home body, only from the navigation) | `/contacts` |

### Replaces (decision of 2026-12-08)

| Place | 2026-12-08 | 2026-12-11 (holds) |
|---|---|---|
| Hero, primary | „Заяви оглед“ → `/contacts` | „Вижте услугите“ → `/services` |
| Hero, secondary | „Виж проектите“ → `/projects` | „Вижте проектите ни“ → `/projects` |
| Final CTA, primary | „Виж колко ще струва“ → `/calculator` | „Изчислете сега“ → `/calculator` |
| Final CTA, secondary | „Виж цените“ → `/price-list` | „Свържете се с нас“ → `/contacts` |

The order at the bottom stays final CTA → projects → reviews (confirmed
2026-12-13).

## Trust strip (owner marks 1–6, third round)

The strip under the hero, `content/home/trust-points.json`. The numbers
„01–03“ stay.

Final text, owner 2026-12-11 ("Запиши и това така"). Each text is two
lines; no further copy review. Point 02 line 2 was corrected with his
approval: a habit is something you do, so „Нашият е, че…“ became „Нашият –
…“. Point 03 jokes back at point 02, so the order 01 → 02 → 03 is fixed on
every viewport. The title of 03 sounds like an ad on purpose: its text
answers that.

| Point | Now (title / text) | Target title | Target text, line 1 / line 2 |
|---|---|---|---|
| 01 | „Фокус върху детайла“ / „Планиране на разкроя и прецизно изпълнение.“ | „10+ години опит“ | „Под всяка плочка има история.“ / „Ние сме прочели повечето.“ |
| 02 | „Ясен работен процес“ / „Оглед, подготовка, облицовка и финален контрол.“ | „Опит и практика в Германия“ | „Казват, че лошите навици остават.“ / „Нашият – вече не можем на око.“ |
| 03 | „Локално обслужване“ / „За обекти във Варна и региона.“ | „Прецизност в детайла“ | „Звучи като реклама за Вас.“ / „Просто „лоши“ навици за нас.“ |

## Final CTA block (owner, 2026-12-11, direction)

- Heading, a question to a visitor who is unsure: „Имате идея и желание, но
  не знаете дали е моментът и колко ще струва?“ (his words; only the
  grammar of „моментът“ fixed).
- Buttons: „Изчислете сега“ → `/calculator` and „Свържете се с нас“ →
  `/contacts`. Larger than today; on mobile one above the other.
- The small label above and any line under the heading: not decided; default
  keep the label as is, no extra line.

## Projects and reviews, one section (owner, 2026-12-13, confirmed)

It replaces the standalone testimonials carousel and the 2026-12-08 projects
section (two images and a text).

- Reference mockup: `/home/agents/audit-clone/.scratch/mockups/home-projects-reviews.html`
  (local only). He accepted the animation: „Точно така трябва да стане.“
- Desktop, left: the `/projects` cover images slide left and right, with arrows
  on the cover. Right: reviews stacked one under another.
- Three reviews slide up from below, once. Nothing scrolls by itself after
  that; the visitor scrolls the rest inside the box.
- Order on every viewport: final CTA block, then projects, then reviews. On
  mobile they are one column in that order. His reason: a visitor on a phone
  may never reach a CTA placed at the bottom.
- Reviews are mock text for now, marked as sample and never in production; he
  replaces them with real ones (at least 4).
- Final CTA: both buttons have the same size; the label „Вашият следващ
  проект“ stays; the italic gold part of the heading is „колко ще струва?“.
- Service cards (lead's reading of "add the 2 lines on top of the current
  ones"): the new text goes on top, the old text stays under it and is not
  deleted; it is the base for a later rewrite of the `<services>` text.
- Later: the process photo.
- `/projects` has no covers yet: `public/media/projects/` does not exist and
  `content/projects/manifest.json` lists template sample collections.

## Icons (owner, 2026-12-13)

- One line-icon set for the whole site:
  `/home/agents/audit-clone/.scratch/mockups/icons/` (local only; see its
  `README.md`). Waiting for his approval.
- Used by: the four process steps on `<home>`, the four calculator category
  icons, the three standards on `<about-us>` (he rejects the current ones),
  and later cases.

## Copy review before planning

The owner writes most of this copy on the spot ("на прима виста"). All new
Bulgarian text in this spec (buttons, service card hooks, section lead,
process steps; the hero heading, hero paragraph and trust strip are final) gets one review pass with him **before this
draft becomes a plan**: the lead proposes the polished text next to his
draft, he approves or edits it once. Facts (years of experience, work in
Germany) stay exactly as he gives them.

Every text keeps the site voice of `content/README.md` ("Voice"): casual
but professional, never cold or brochure-like. The rule wins over a single
wording he picks; when his wording breaks it, the lead says so and offers a
fix (owner, 2026-12-11).

The review also reads every visible text on `<home>` for words meant for the
builder, not the visitor (like the services lead, mark 8: „…както в
калкулатора…“). None may reach the site. Owner, 2026-12-11, pointing at
mark 8: "Точно така, и после нямаме глупост като тази тук".

## Services grid (owner marks 8–12)

The texts live in `content/services/services.json`, which `<services>` also
reads (`src/logic/services/loadServicesPage.ts`).

| # | Element | Now | Target |
|---|---|---|---|
| 8 | Section lead | „Четирите основни посоки — както в калкулатора: баня, интериор, екстериор и стълбища.“ | **Final:** „Изберете откъде да започнем. Останалото го мислим ние.“ |
| 9 | Bathroom card text | „Красивата баня започва от скритото под плочките. Основа, хидроизолация и детайли.“ | **Final:** „Плочките са последното, което ще видите. Първо идва…“ |
| 10 | Interior card text | „Бързо, без изненади и без компромис с качеството. Дори когато не сте на място.“ | **Final:** „Бързо, без изненади и без компромис. Дори когато…“ |
| 11 | Exterior card text | „Докато другите къртят, Вие пиете кафето си. Декинг и естествен камък.“ | **Final:** „Студът разлепва плочките на терасата. Освен ако…“ |
| 12 | Stairs card text | „Ние не строим евтино, ние строим вечно.“ | **Final:** „По стълбите се познава майсторът, защото…“ |

The trailing „…“ is intentional: the card ends on an open sentence.
Final texts: owner picks of 2026-12-11 (option „б“ for each of 8–12).

## Process section (owner marks 13–22)

| Step | Label (19–22) | Title | Text |
|---|---|---|---|
| 1 | icon + „Стъпка 1“ | „Оглед и консултация“ (unchanged) | **Final:** „Идваме на място, мерим и оглеждаме. Вие разказвате какво си представяте.“ (15) |
| 2 | icon + „Стъпка 2“ | „Подготовка и планиране“ (13, was „Подготовка“) | **Final:** „Предлагаме Ви какви материали да вземете и в какъв ред да вървят нужните стъпки.“ (16). „Предлагаме“, not „налагаме“; „нужните стъпки“ so no step is named where it does not apply. |
| 3 | icon + „Стъпка 3“ | „Професионално изпълнение“ (14, was „Полагане на облицовките“) | **Final:** „Всякакви видове и формати, с правилното лепило за всяка плочка. Бързо, където може, бавно, където трябва.“ (17). Germany is not repeated here: trust point 02 already says it. |
| 4 | icon + „Стъпка 4“ | „Финален контрол“ (unchanged) | **Final:** „Оглеждаме всичко заедно. Ако сте доволни, ние си тръгваме, а Вие – ако решите – оставяте отзив.“ (18). Leads into the testimonials section. |

- Each step gets an icon when the meaning is not obvious from the text
  ("Иконка ако не се подразбира"), and the label „Стъпка N“.
- The four steps are joined into one path: a dashed line that runs through
  the steps and winds slightly ("пътека").
- Step texts: final, approved by the owner 2026-12-11 (his drafts, polished).
- Section text under „Нашият подход“ (owner pick, 2026-12-11, final): „Всеки
  обект е различен, затова започваме с разбиране: каква е основата, какви
  материали трябват и какво позволява мястото.“ The section title is
  unchanged.
- Step 4 promises that the client can leave a review, so the review path
  must exist: see Open, „Collecting reviews“.

## Testimonials (owner mark 1, second round)

Now: a static grid of three cards titled „Примерни отзиви“ with sample text
(`src/ui/components/organisms/home/Testimonials.tsx`,
`content/home/testimonials.json`). It is visible on the dev server, and
`main` has the same code.

Target: like `.artefacts/testimonials-desktop-verify.png` (owner's reference
image, gitignored): one large italic quote centred on a light band, gold
opening and closing quote marks, the source below in small text, dots under
it with the active dot drawn as a wider gold bar.

Behaviour, from his decisions of 2026-12-08 and 2026-12-09 (rounds 2–4 in
the lead's local notes), confirmed again on 2026-12-11 ("20, 30, 50 отзива"):

- One quote at a time. The carousel takes any number of quotes from
  `content/home/testimonials.json`; nothing is hard-coded. Simplest possible
  code.
- No autoplay.
- Desktop: left and right arrow icons, at least 10% in from the screen edge.
  A click anywhere in an edge zone (about 5–15% in from each side) counts as
  that arrow.
- Mobile: swipe. The arrows stay as the non-swipe way to move.
- Dots: a fixed maximum number. With many quotes one dot stands for a group
  of quotes. After the last quote it loops to the first.
- Sample quotes: 3–4 now, to finish the styling. Sample quotes must not be
  visible in production; the section stays hidden there until real quotes
  exist.
- The carousel scrolls only inside its own box; the page never scrolls
  sideways. Arrows and dots are buttons, keyboard operable, with the touch
  sizes of `DESIGN-SYSTEM.md`.

## Earlier home decisions still standing (2026-12-08 / 2026-12-09)

Not yet re-marked by the owner on 2026-12-11; they hold unless he changes
them when he reaches those parts.

- Home projects section: two images and a short text, like the lead's
  reference `ref-home-projects.png`. Both images and one text link go to
  `/projects`.
- Animations: three kinds (heading slide-up, gold underline, button shine),
  combined differently per section; light and cheap.

## Found by the lead (not marked by the owner)

- The process section photo is a stock picture of engineering students with a
  university logo on the jacket. It is not tiling work and it shows someone
  else's brand. It should be replaced by one of the owner's own photos.

## Open

Each item has the lead's default.

- **Icons:** he approves the set; see "Icons".
- **Process photo:** which of the owner's photos replaces the stock one.
- **Shared texts:** marks 8–12 also change `<services>`. Default: one text
  for both pages.
- **Testimonials in production:** hidden until real quotes exist (decision
  of 2026-12-08). Default: hidden on production builds, shown on dev and
  preview.
- **Collecting reviews:** step 4 and the testimonials section say clients
  leave real reviews. Owner gave his Google Business link on 2026-12-11:
  https://share.google/RbwdRUgy6PFq9sw9f (it redirects to a Google
  `share.google` page; it is a share link, not necessarily the „write a
  review“ link). Checked by the owner's screenshot, 2026-12-11: the page
  shows the „Добавете отзив“ button, so the link works as a review path
  (one extra click). The profile has no reviews yet. Default: the owner
  hands the client this link at the final inspection; no review form on the
  site. A direct „ask for reviews“ link from Google Business would save the
  click; optional.
- **The owner's list continues** ("После ще довърша"): the projects section
  is not reviewed yet. The footer is on every page; when he reviews it, it
  goes to the site header draft or a footer draft, not here.
