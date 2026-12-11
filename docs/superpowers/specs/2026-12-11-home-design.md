# Home — design

Status: **DRAFT, collecting owner input. Not approved. Do not plan or build
from this file yet.**
Source: brainstorming with the owner on the dev server, 2026-12-11. He
marked elements on `<home>` and numbered them; his words: "Запиши всичко до
тук както съм го маркирал. После ще довърша".

## Task

1. Page: `<home>` (`/`); the header is shared by every page.
2. Where: header, hero, services grid, process section, final CTA block.
3. Viewport: both, mobile first (`PLAN.md`). Mobile placement of the header
   phone is still open (see Open).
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
13. Docs affected: `GLOSSARY.md` if the call button in the header gets a new
    name; `docs/reference/contacts-spec.md` `K2-4` (the call button is reused);
    `content/home/home-hero.json`, `content/services/services.json`,
    `content/site/navigation.json`.
14. Open: see the last section.

## Buttons (owner marks 1–7)

| # | Place | Now | Target | Link |
|---|---|---|---|---|
| 1 | Header, primary | „Заяви оглед“ → `/contacts` | unchanged | `/contacts` |
| 2 | Header, theme icon spot | `ThemeMenu` icon | the masked phone `+359 89X XXX XXX`; a click does what the call `ContactButton` does on `<contacts>` (`K2-4`: `tel:` on mobile, number bubble on desktop). The `ThemeMenu` moves elsewhere (open) | call |
| 3 | Hero, primary | „Заяви оглед ↗“ → `/contacts` | „Виж услугите“ | `/services` |
| 4 | Hero, secondary | „Виж услугите“ → `/services` | „Виж проектите ни“ | `/projects` |
| 5 | Process section | „Повече за нас ↗“ | unchanged | `/about-us` |
| 6 | Final CTA, primary | „Виж цените“ → `/price-list` | „Изчисли“ | `/calculator` |
| 7 | Final CTA, secondary | „Свържете се с нас ↗“ → `/contacts` | „Виж цените“ | `/price-list` |

### Replaces (decision of 2026-12-08)

| Place | 2026-12-08 | 2026-12-11 (holds) |
|---|---|---|
| Header | „Изчисли цена“ → `/calculator` (on calculator pages „Виж цените“) | „Заяви оглед“ → `/contacts`, plus the masked phone |
| Hero, primary | „Заяви оглед“ → `/contacts` | „Виж услугите“ → `/services` |
| Hero, secondary | „Виж проектите“ → `/projects` | „Виж проектите ни“ → `/projects` |
| Final CTA, primary | „Виж колко ще струва“ → `/calculator` | „Изчисли“ → `/calculator` |
| Final CTA, secondary | „Виж цените“ → `/price-list` | same |

Still valid from 2026-12-08 unless he says otherwise: on calculator subpages
the header is hidden on mobile and stays on desktop; the order at the bottom
is final CTA → projects → testimonials.

## Trust strip (owner marks 1–6, third round)

The strip under the hero, `content/home/trust-points.json`. The numbers
„01–03“ stay.

| Point | Now (title / text) | Target title | Target text (owner draft) |
|---|---|---|---|
| 1 | „Фокус върху детайла“ / „Планиране на разкроя и прецизно изпълнение.“ | „10+ години опит“ | „Десетилетие практика в лепенето на плочки и цялостния ремонт на бани.“ |
| 2 | „Ясен работен процес“ / „Оглед, подготовка, облицовка и финален контрол.“ | „Опит и практика в Германия“ | „Години практика както тук, така и навън.“ |
| 3 | „Локално обслужване“ / „За обекти във Варна и региона.“ | „Качествено изпълнение“ | „Работим за да стане, вечно. Истинската работа се вижда след година, две, пет. Евтиното сега, е скъпото утре.“ |

Note for the copy review: „навън“ in point 2 can read as "abroad" or as
"outdoors" (exterior work). He means abroad (Germany, from the title).

## Copy review before planning

The owner writes most of this copy on the spot ("на прима виста"). All new
Bulgarian text in this spec (buttons, service card hooks, section lead,
process steps, trust strip) gets one review pass with him **before this
draft becomes a plan**: the lead proposes the polished text next to his
draft, he approves or edits it once. Facts (years of experience, work in
Germany) stay exactly as he gives them.

The review also reads every visible text on `<home>` for words meant for the
builder, not the visitor (like the services lead, mark 8: „…както в
калкулатора…“). None may reach the site. Owner, 2026-12-11, pointing at
mark 8: "Точно така, и после нямаме глупост като тази тук".

## Services grid (owner marks 8–12)

The texts live in `content/services/services.json`, which `<services>` also
reads (`src/logic/services/loadServicesPage.ts`).

| # | Element | Now | Target |
|---|---|---|---|
| 8 | Section lead | „Четирите основни посоки — както в калкулатора: баня, интериор, екстериор и стълбища.“ | New copy. The current text is an internal instruction that leaked onto the site. |
| 9 | Bathroom card text | „Красивата баня започва от скритото под плочките. Основа, хидроизолация и детайли.“ | A hook that stops where it gets interesting, so the visitor clicks. Owner draft: „Красивата баня започва от скритото под плочките. Винаги започваме от…“ |
| 10 | Interior card text | „Бързо, без изненади и без компромис с качеството. Дори когато не сте на място.“ | Same style. Owner direction: „…дори когато…“, ending at the interesting point. |
| 11 | Exterior card text | „Докато другите къртят, Вие пиете кафето си. Декинг и естествен камък.“ | Owner draft: „Обикновено зимата е тежка за екстериора, но още по-тежко е…“ |
| 12 | Stairs card text | „Ние не строим евтино, ние строим вечно.“ | Owner draft: „Стълбите са показателят за майсторство, защото…“ |

The trailing „…“ is intentional: the card ends on an open sentence.

## Process section (owner marks 13–22)

| Step | Label (19–22) | Title | Text |
|---|---|---|---|
| 1 | icon + „Стъпка 1“ | „Оглед и консултация“ (unchanged) | „Идваме на място, оглеждаме помещението, вземаме размери и обсъждаме идеите ви.“ (15) |
| 2 | icon + „Стъпка 2“ | „Подготовка и планиране“ (13, was „Подготовка“) | „Получавате ясни насоки за материали и последователност. Къртене, ВиК, изравняване и хидроизолация.“ (16) |
| 3 | icon + „Стъпка 3“ | „Професионално изпълнение“ (14, was „Полагане на облицовките“) | „Лепене по немски стандарт. Всички видове и формати. С подходяща система и материал за лепене.“ (17) |
| 4 | icon + „Стъпка 4“ | „Финален контрол“ (unchanged) | „Съвместен оглед, проверка на фуги, ъгли, цялостно изпълнение.“ (18) |

- Each step gets an icon when the meaning is not obvious from the text
  ("Иконка ако не се подразбира"), and the label „Стъпка N“.
- The four steps are joined into one path: a dashed line that runs through
  the steps and winds slightly ("пътека").
- Step texts are his drafts; the agent polishes the Bulgarian, he approves.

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
- Mobile menu: the ☰ button left of the logo. It peeks twice only, at about
  15 s and 45 s, and only while the user scrolls.

## Found by the lead (not marked by the owner)

- The process section photo is a stock picture of engineering students with a
  university logo on the jacket. It is not tiling work and it shows someone
  else's brand. It should be replaced by one of the owner's own photos.

## Open

Each item has the lead's default.

- **Theme icon:** where it moves. Default: the footer.
- **Header button on calculator pages:** on 2026-12-08 it was „Виж цените“
  there. Default: „Заяви оглед“ on every page, as marked on 2026-12-11.
- **Step icons:** which icon per step. Lead's call ("Иконка ако не се
  подразбира").
- **Process photo:** which of the owner's photos replaces the stock one.
- **Phone on mobile:** the header on mobile has no room for the full masked
  number. Default: a handset icon only, same behaviour.
- **Section lead (8):** the new text. Default: the agent drafts three, he
  picks.
- **Shared texts:** marks 8–12 also change `<services>`. Default: one text
  for both pages.
- **„Изчисли“ (6):** the exact label. Default: as he wrote it.
- **Testimonials in production:** hidden until real quotes exist (decision
  of 2026-12-08). Default: hidden on production builds, shown on dev and
  preview.
- **The owner's list continues** ("После ще довърша"): the projects section
  and the footer are not reviewed yet.
