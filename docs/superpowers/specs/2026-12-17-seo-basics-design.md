# SEO basics — design

Status: **Approved by the owner**, 2026-12-17 („Давай нататък“, after the
slug table below was shown; he asked for the slugs himself and called them
the most important part). Start at `writing-plans`.
Source: brainstorming with the owner, 2026-12-17. Input: the Haiku research in
`.artefacts/seo/` (gitignored: `findings.md`, `keywords.md`, `proposals.md`).
Start at `writing-plans` once approved.

## Task

PLAN.md section 7, the part that needs no owner data first: make the site
readable for Google and for AI answer engines before launch.

0. **First, Bulgarian URLs** (the owner: the most important part). The site is
   not live and Google has no page of it, so the routes are **renamed in
   place, with no redirects**: no old URL is public, and a second URL per
   page would be duplicate content. Only the public path changes: the
   `src/app/` folders, the route registry in `project.config.json`, hrefs in
   `content/`, and tests that assert a URL. Internal page ids
   (`content/<id>/`, `docs/pages/<id>/`, the glossary) stay English (the
   lead's call, far fewer files touched). Latin letters, not Cyrillic, so a
   shared link stays readable.

   | Now | Becomes |
   | --- | --- |
   | `/services` | `/uslugi` |
   | `/services/bathroom` | `/uslugi/banya` |
   | `/services/interior` | `/uslugi/vatreshni` |
   | `/services/exterior` | `/uslugi/vanshni` |
   | `/services/stairs` | `/uslugi/stalbishta` |
   | `/calculator` (and its 4 branches) | `/kalkulator` (same branches, same Bulgarian words) |
   | `/projects` | `/proekti` |
   | `/about-us` | `/za-nas` |
   | `/price-list` | `/ceni` |
   | `/contacts` | `/kontakti` |
   | `/privacy-policy` | `/poveritelnost` |

   The calculator branch `staircase` becomes `stalbishta`, `exterior`
   `vanshni`, `interior` `vatreshni`, `bathroom` `banya`. The existing
   `/home` to `/` redirect stays; the `?category=` redirects keep working
   with the new paths.
1. Per route: a title, a description, Open Graph and Twitter fields, a
   canonical URL (`metadataBase` = `https://protiles.bg`).
2. `sitemap.xml` and `robots.txt` as Next.js routes (`src/app/sitemap.ts`,
   `src/app/robots.ts`), listing only published routes.
3. LocalBusiness JSON-LD on the pages that need it (Home, Contacts), built
   only from fields the owner has given.
4. `public/llms.txt`, short, English structure with Bulgarian page names.
5. Done when: each item is visible in the built HTML or the route output, no
   field is invented, the checks pass, and the owner has seen the list of
   titles and descriptions and said yes.
6. Out of scope: redirects from old URLs (none are public), the decking route
   (`exterior-deck.json` has no route, a separate decision),
   keyword-driven copy rewrites, Search Console and analytics, any
   new package, the Google Business Profile and the Facebook page (the owner
   fixes them himself: hide the street address, set Varna as the service
   area, one exact business name, real reviews).
7. The project gallery photos are not part of this spec. They were copied for
   a trial and removed; their folder slugs will be Bulgarian when they return
   (`terasa`, `interesno-reshenie`, `dekink-gutjahr`, `home-made`,
   `banya-kombo`).

## Approaches

- **Haiku gathers, the lead applies** (chosen by the owner): Haiku ran the
  `seo` skill, read-only, and wrote three files. The lead checks them against
  the repo and applies only the technical parts. Cheap research, one judge.
- One session does research and code: no second opinion on the research, and
  the research cost lands in the lead's context.
- Skip the research and write the metadata from the lead's own knowledge:
  no local-search evidence, no list of what the owner must supply.

## Decisions

- **Name and domain:** the domain is `protiles.bg`. The owner decided this
  covers the name clash with protiles.net (a Scrabble company): not a problem
  for the launch.
- **„Десетилетия семеен занаят“** (`content/about-us/about-us.json`) is true:
  the owner wrote it. It stays.
- **Main town:** Varna (the site name is "Stefanov ProTiles Varna"). The exact
  service area ("20 km" or "региона") is the owner's, see Open.
- **Copy stays the owner's.** Titles and descriptions are site copy: the lead
  shows one list, the owner says yes or edits, then it goes into
  `content/site/site-meta.json`. Voice rules of `.claude/rules/content.md`
  apply: formal „Вие“, no boasting.
- **Reviews:** `content/home/testimonials.json` holds „ПРИМЕР“ text. No
  `aggregateRating` and no `Review` markup until real reviews exist.
- **Missing data is left out, not guessed.** A JSON-LD field without owner
  data is omitted. A phone number comes only from `NEXT_PUBLIC_CONTACT_PHONE`;
  while it is blank, JSON-LD has no `telephone`.
- **Text in JSON, logic in code:** descriptions and OG text live in `content/`
  and are read through `src/logic/site/`; no literals in `.tsx`
  (`.claude/rules/content.md`).

## Business facts given by the owner (2026-12-17, from his Google Business Profile)

- The business has **no shop**: it is a service-area business serving Varna.
  JSON-LD therefore has **no `streetAddress`**; it uses `areaServed` (Varna).
- Working hours: Mon 07:00–16:00, Tue 07:30–16:00, Wed–Fri 07:00–16:00,
  Sat 09:00–14:00, Sun closed. They go into `content/` and
  `openingHoursSpecification`.
- The phone comes only from `NEXT_PUBLIC_CONTACT_PHONE` (hosting env), never
  from the repo.
- The Google profile is currently named `StefanovProTiles`, the Facebook page
  `ProTiles` (category "Real estate"), the site "Stefanov ProTiles". The
  owner picks one exact name; the site, JSON-LD and both profiles then match.

## Open (owner data; the plan marks each task that waits on it)

- Service towns and area radius ("20 km" or "региона"), legal name, the one
  exact business name.
- Whether `llms.txt` is wanted at all (Google does not use it; some AI tools
  read it). Default: add it, it costs one file.

## What is left to the builder

- Where the per-route description keys go in `site-meta.json` and how
  `generateMetadata` reads them.
- Rule IDs and tests (`// spec: <ID>`): new IDs in the page rules files
  before the tests.
- Whether JSON-LD is a small Server Component or an inline helper in the
  layers `ARCHITECTURE.md` allows.
- Verify with the built HTML (`view-source`) and a JSON-LD check, not by eye.
