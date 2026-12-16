# Home — design

Status: **Approved by the owner**, 2026-12-13 ("направи само spec да го дам на
opus да се занимава"). Start at `writing-plans`.
Source: brainstorming with the owner on the dev server, 2026-12-11. He
marked elements on `<home>` and numbered them; his words: "Запиши всичко до
тук както съм го маркирал. После ще довърша".

Mockups for this work live in `.scratch/mockups/` (gitignored, local only).

Reference images (his and the lead's) show the idea only, never the final
result. Owner, 2026-12-11: "Изображенията които съм давал са образни. Само
идеята."

## Task

1. Page: `<home>` (`/`), plus the icon swap named in „Calls by the lead“.
2. Where: hero, trust strip, services grid, process section, final CTA block,
   projects and reviews section.
3. Viewport: both, mobile first (`PLAN.md`).
4. Type: behaviour change, layout, copy.
5. Now: see each item below.
6. Target: the sections below. All Bulgarian text in them is final.
7. Reference: owner marks on the dev server; the mockup in „Projects and
   reviews“.
8. Done when: `<home>` shows every final text and link below; the order is
   hero, trust strip, services, process, final CTA, projects and reviews; the
   page never scrolls sideways on a phone; the checks pass.
9. Out of scope: header and mobile menu ([their own
   spec](../header/design.md)); footer; the process photo; the
   `/projects` galleries and covers; real reviews; rewriting the old
   `<services>` texts.
10. Priority: `PLAN.md`, "2. Home".
11. Copy: final, as written here. The site voice is in `content/README.md`
    ("Voice").
12. Docs affected: `content/home/*.json`, `content/services/services.json`,
    `content/projects/projects.json`.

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

| #   | Place                | Now                                 | Target                                                                                                                                                                    | Link          |
| --- | -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 3   | Hero, primary        | „Заяви оглед ↗“ → `/contacts`       | „Вижте услугите“ (voice: „Вие“ form, not „Виж“)                                                                                                                           | `/services`   |
| 4   | Hero, secondary      | „Виж услугите“ → `/services`        | „Вижте проектите ни“ (voice: „Вие“ form)                                                                                                                                  | `/projects`   |
| 5   | Process section      | „Повече за нас ↗“                   | unchanged                                                                                                                                                                 | `/about-us`   |
| 6   | Final CTA, primary   | „Виж цените“ → `/price-list`        | „Изчислете сега“ (owner, later the same day; replaces „Изчисли“, which was the informal „ти“ form)                                                                        | `/calculator` |
| 7   | Final CTA, secondary | „Свържете се с нас ↗“ → `/contacts` | „Свържете се с нас“ (owner, later the same day; REOPENS the earlier mark „Виж цените“, so `/price-list` is no longer linked from the home body, only from the navigation) | `/contacts`   |

### Replaces (decision of 2026-12-08)

| Place                | 2026-12-08                            | 2026-12-11 (holds)                 |
| -------------------- | ------------------------------------- | ---------------------------------- |
| Hero, primary        | „Заяви оглед“ → `/contacts`           | „Вижте услугите“ → `/services`     |
| Hero, secondary      | „Виж проектите“ → `/projects`         | „Вижте проектите ни“ → `/projects` |
| Final CTA, primary   | „Виж колко ще струва“ → `/calculator` | „Изчислете сега“ → `/calculator`   |
| Final CTA, secondary | „Виж цените“ → `/price-list`          | „Свържете се с нас“ → `/contacts`  |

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

| Point | Now (title / text)                                                        | Target title                 | Target text, line 1 / line 2                                           |
| ----- | ------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------- |
| 01    | „Фокус върху детайла“ / „Планиране на разкроя и прецизно изпълнение.“     | „10+ години опит“            | „Под всяка плочка има история.“ / „Ние сме прочели повечето.“          |
| 02    | „Ясен работен процес“ / „Оглед, подготовка, облицовка и финален контрол.“ | „Опит и практика в Германия“ | „Казват, че лошите навици остават.“ / „Нашият – вече не можем на око.“ |
| 03    | „Локално обслужване“ / „За обекти във Варна и региона.“                   | „Прецизност в детайла“       | „Звучи като реклама за Вас.“ / „Просто „лоши“ навици за нас.“          |

## Final CTA block (owner, 2026-12-11 and 2026-12-13)

- Label above the heading: „Вашият следващ проект“, as today.
- Heading: „Имате идея и желание, но не знаете дали е моментът и колко ще
  струва?“ Only „колко ще струва?“ is italic and gold.
- No line under the heading.
- Buttons: „Изчислете сега“ → `/calculator` and „Свържете се с нас“ →
  `/contacts`. Both the same size, larger than today; on mobile one above the
  other.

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
- `/projects` has no covers yet: `public/media/projects/` does not exist and
  `content/projects/manifest.json` lists template sample collections.

## Icons (owner, 2026-12-13)

- One icon set for the whole site:
  `/home/agents/audit-clone/.scratch/mockups/icons/` (local only; see its
  `README.md`). He approved it. `icons-preview.html` shows the final pick for
  every place, on a dark and a light background.
- Most are line SVGs in `svg/`. Eight places use pictures cut from his own
  sheet, in `crops/` (his numbered picks, 2026-12-13). Light theme:
  `<name>.png`. Dark theme: `<name>-dark.png`, the sharp flat version (he
  rejected the originals on dark: they look like they glow).

  | Place                           | Picture in `crops/` |
  | ------------------------------- | ------------------- |
  | `step-execution`, `tile-cutter` | `tile-cutter`       |
  | `calc-stairs`                   | `stairs`            |
  | `about-silicone`                | `silicone`          |
  | `wet-saw`                       | `wet-saw`           |
  | `demolition`                    | `demolition`        |
  | `laying`                        | `laying`            |
  | `priming`                       | `priming`           |

- Used by: the four process steps on `<home>`, the four calculator category
  icons, the three standards on `<about-us>` (he rejects the current ones),
  and later cases.
- Replaced on 2026-12-13 by the owner's new set (Icons_v2, built with `/home/agents/TOOLS/Icons`). The notes above are the history.

## Words for the builder

No text written for the builder may reach the site. Owner, 2026-12-11,
pointing at the old services lead („…както в калкулатора…“): "Точно така, и
после нямаме глупост като тази тук". The lead read the home content files on
2026-12-13; the old lead was the only one.

## Services grid (owner marks 8–12)

The texts live in `content/services/services.json`, which `<services>` also
reads (`src/logic/services/loadServicesPage.ts`).

| #   | Element            | Now                                                                                    | Target                                                              |
| --- | ------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 8   | Section lead       | „Четирите основни посоки — както в калкулатора: баня, интериор, екстериор и стълбища.“ | **Final:** „Изберете откъде да започнем. Останалото го мислим ние.“ |
| 9   | Bathroom card text | „Красивата баня започва от скритото под плочките. Основа, хидроизолация и детайли.“    | **Final:** „Плочките са последното, което ще видите. Първо идва…“   |
| 10  | Interior card text | „Бързо, без изненади и без компромис с качеството. Дори когато не сте на място.“       | **Final:** „Бързо, без изненади и без компромис. Дори когато…“      |
| 11  | Exterior card text | „Докато другите къртят, Вие пиете кафето си. Декинг и естествен камък.“                | **Final:** „Студът разлепва плочките на терасата. Освен ако…“       |
| 12  | Stairs card text   | „Ние не строим евтино, ние строим вечно.“                                              | **Final:** „По стълбите се познава майсторът, защото…“              |

The trailing „…“ is intentional: the card ends on an open sentence.
Final texts: owner picks of 2026-12-11 (option „б“ for each of 8–12).

## Process section (owner marks 13–22)

| Step | Label (19–22)     | Title                                                          | Text                                                                                                                                                                                            |
| ---- | ----------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | icon + „Стъпка 1“ | „Оглед и консултация“ (unchanged)                              | **Final:** „Идваме на място, мерим и оглеждаме. Вие разказвате какво си представяте.“ (15)                                                                                                      |
| 2    | icon + „Стъпка 2“ | „Подготовка и планиране“ (13, was „Подготовка“)                | **Final:** „Предлагаме Ви какви материали да вземете и в какъв ред да вървят нужните стъпки.“ (16). „Предлагаме“, not „налагаме“; „нужните стъпки“ so no step is named where it does not apply. |
| 3    | icon + „Стъпка 3“ | „Професионално изпълнение“ (14, was „Полагане на облицовките“) | **Final:** „Всякакви видове и формати, с правилното лепило за всяка плочка. Бързо, където може, бавно, където трябва.“ (17). Germany is not repeated here: trust point 02 already says it.      |
| 4    | icon + „Стъпка 4“ | „Финален контрол“ (unchanged)                                  | **Final:** „Оглеждаме всичко заедно. Ако сте доволни, ние си тръгваме, а Вие – ако решите – оставяте отзив.“ (18). Leads into the reviews.                                                      |

- Each step gets an icon when the meaning is not obvious from the text
  ("Иконка ако не се подразбира"), and the label „Стъпка N“.
- The four steps are joined into one path: a dashed line that runs through
  the steps and winds slightly ("пътека").
- Step texts: final, approved by the owner 2026-12-11 (his drafts, polished).
- Section text under „Нашият подход“ (owner pick, changed by the owner
  2026-12-13, final): „Всеки обект е различен, затова започваме с
  разбирането на основата, какви материали ще са подходящи и какво позволява
  мястото.“ The section title is unchanged.
- Step 4 promises that the client can leave a review, so the review path
  must exist: see „Calls by the lead“, „Collecting reviews“.

## Animations (2026-12-08, still standing)

Three kinds (heading slide-up, gold underline, button shine), combined
differently per section; light and cheap. With reduced motion nothing moves.

## Found by the lead (not marked by the owner)

- The process section photo is a stock picture of engineering students with a
  university logo on the jacket. It is not tiling work and it shows someone
  else's brand. It should be replaced by one of the owner's own photos.

## Calls by the lead

- **Covers until `/projects` has photos:** the projects block shows the photos
  already in `content/projects/projects.json`. Each title and alt text must
  describe its own photo (today „Баня“ and „Интериор“ are swapped and
  „Детайл“ shows a living room).
- **Reviews:** they stay in `content/home/testimonials.json`, any number. The
  sample ones show on dev and preview only. In production, with no real
  review, the reviews box is hidden and the covers take the full width. The
  reviews have no heading of their own.
- **Service cards:** `<home>` and `<services>` show only the new text; the
  old texts are removed (owner, 2026-12-13, in the brainstorm session: "кажи
  ми да остави само новия текст"; it replaces his earlier "да се добавят 2та
  реда най-отгоре на сегашните").
- **Icons:** the four process steps use `step-inspection`, `step-planning`,
  `step-execution`, `step-final`. The calculator category icons and the three
  `<about-us>` standards are replaced with `calc-*` and `about-*`. Where the
  table in „Icons“ names a picture, it is used instead of an SVG.
- **Collecting reviews:** no review form on the site. He hands the client his
  Google Business link at the final inspection:
  https://share.google/RbwdRUgy6PFq9sw9f (the page has „Добавете отзив“).
