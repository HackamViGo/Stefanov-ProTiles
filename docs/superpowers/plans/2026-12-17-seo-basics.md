# SEO basics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bulgarian public URLs, per-route metadata, `sitemap.xml`, `robots.txt`, `llms.txt` and LocalBusiness JSON-LD, so a Bulgarian-only site can be found before launch.

**Architecture:** One contract file (`src/contracts/site/siteRoutes.ts`) owns every public path and the map from a URL segment to an internal id (`bathroom`, `staircase`, …). Pages, templates, `next.config.ts` and tests read paths from it; the internal ids and `content/<id>/` folders stay English. Metadata text lives in `content/site/`, read through `src/logic/site/`.

**Tech Stack:** Next.js App Router metadata routes (`sitemap.ts`, `robots.ts`, `generateMetadata`), Vitest, Playwright. No new package.

**Spec:** `docs/superpowers/specs/2026-12-17-seo-basics-design.md`. Research input (gitignored, read-only): `.artefacts/seo/proposals.md`.

## Global Constraints

- Dependency versions frozen, no new package (`AGENTS.md`).
- Routes are renamed in place, **no redirects from old paths**; the only redirects stay `/home` → `/` and the `?category=` ones (new destinations).
- New public paths (Latin): `/uslugi`, `/uslugi/banya|vatreshni|vanshni|stalbishta`, `/kalkulator`, `/kalkulator/banya|vatreshni|vanshni|stalbishta`, `/proekti`, `/za-nas`, `/ceni`, `/kontakti`, `/poveritelnost`.
- Internal ids stay: service slugs `bathroom|interior|exterior|stairs`, calculator ids `bathroom|interior|exterior|staircase`, `content/<id>/`, `docs/pages/<id>/`, glossary.
- Copy and URLs live in `content/`, never as literals in `.tsx` or `src/logic` (`.claude/rules/content.md`). Site copy is Bulgarian, formal „Вие“, no boasting.
- Titles at most 60 characters, descriptions at most 155.
- No `aggregateRating`, no `Review` markup, no `streetAddress`. `telephone` only from `NEXT_PUBLIC_CONTACT_PHONE`.
- Strict lint, zero warnings; every deviation has an inline `WHY` comment (`ADR-0014`).
- Every test carries `// spec: <ID>` with an ID from `SPEC.md`.
- Implementers never commit or push; the lead commits only when the owner says.
- Model for every task: Sonnet (the plan gives signatures and values, not bodies).

## Review Focus

- Old English paths (`/services/bathroom`, `/calculator`, `/contacts`) answer 404, not 200.
- The internal id used as a URL segment (`/uslugi/stairs`, `/kalkulator/staircase`) answers 404.
- `/kalkulator?category=bathroom` lands on `/kalkulator/banya`.
- `/proekti/<unknown>` answers 404; the sitemap lists only published gallery slugs (zero today, so none).
- JSON-LD with the phone env empty has no `telephone` key, parses as JSON, and a `<` in any string cannot close the script tag.

---

## File structure

- Create `src/contracts/site/siteRoutes.ts`: path constants, segment maps, helpers.
- Create `src/logic/site/loadSiteUrl.ts` (reads `siteUrl`), `src/logic/site/buildRouteMetadata.ts` (title, description, OG, canonical per route key), `src/logic/site/buildLocalBusinessJsonLd.ts`.
- Create `src/ui/components/atoms/site/JsonLdScript.tsx`.
- Create `src/app/sitemap.ts`, `src/app/robots.ts`, `public/llms.txt`, `content/site/local-business.json`.
- Create `docs/pages/seo/rules.md`; modify `SPEC.md` (section for `C15-*`).
- Rename `src/app/{services,calculator,projects,about-us,price-list,contacts,privacy-policy}` to the Bulgarian folder names. `src/app/home/actions.ts` is not a route and stays.
- Modify `content/site/site-meta.json` and `src/contracts/site/siteMeta.ts`, `src/logic/site/parseSiteMeta.ts`, `src/logic/site/loadSiteMeta.ts`.

## Task 1: Rules and the route contract

**Files:**
- Create: `docs/pages/seo/rules.md`, `src/contracts/site/siteRoutes.ts`, `tests/contracts/site/siteRoutes.test.ts`
- Modify: `SPEC.md` (new section `## [seo/rules](docs/pages/seo/rules.md)` listing the IDs)

**Interfaces:**
- Produces (exact names, used by Tasks 2 to 6):
  - `export const SITE_PATHS: { home: "/"; services: "/uslugi"; calculator: "/kalkulator"; projects: "/proekti"; aboutUs: "/za-nas"; priceList: "/ceni"; contacts: "/kontakti"; privacyPolicy: "/poveritelnost" }`
  - `export const SERVICE_URL_SEGMENTS: Record<ServiceDetailSlug, string>` = bathroom `banya`, interior `vatreshni`, exterior `vanshni`, stairs `stalbishta`.
  - `export const CALCULATOR_URL_SEGMENTS: Record<string, string>` = bathroom `banya`, interior `vatreshni`, exterior `vanshni`, staircase `stalbishta`.
  - `export function servicePath(slug: ServiceDetailSlug): string`, `export function calculatorPath(id?: string): string` (no id gives the hub path).
  - `export function serviceSlugFromSegment(segment: string): ServiceDetailSlug | undefined`, `export function calculatorIdFromSegment(segment: string): string | undefined` (undefined for an internal id or an unknown word).

- [ ] **Step 1:** Write `docs/pages/seo/rules.md` with these rules (text from the spec, one line each) and list the IDs in `SPEC.md`:
  `C15-1` public paths are the Bulgarian table and no old path answers 200; `C15-2` URL segments map to internal ids through one registry, an unknown segment or an internal id is a 404; `C15-3` every route has title, description and canonical from site meta; `C15-4` Open Graph and Twitter fields per route; `C15-5` the sitemap lists the published routes only; `C15-6` robots allows all and names the sitemap, calculator pages are `noindex, follow`; `C15-7` LocalBusiness JSON-LD on Home and Contacts without street address, rating or review; `C15-8` `/llms.txt` lists the Bulgarian paths; `C15-9` the site URL comes from content, not from code.
- [ ] **Step 2:** Write the failing test `tests/contracts/site/siteRoutes.test.ts` (`// spec: C15-2`): `servicePath("bathroom") === "/uslugi/banya"`; `calculatorPath() === "/kalkulator"`; `calculatorPath("staircase") === "/kalkulator/stalbishta"`; `serviceSlugFromSegment("stalbishta") === "stairs"`; `serviceSlugFromSegment("stairs") === undefined`; `calculatorIdFromSegment("staircase") === undefined`; every `ServiceDetailSlug` in `SERVICE_DETAIL_SLUGS` and every `category.id` in `content/calculator/calculator-page.json` has a segment, and all segments are unique and match `^[a-z][a-z0-9-]*$`.
- [ ] **Step 3:** Run `pnpm exec vitest run tests/contracts/site/siteRoutes.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 4:** Implement the interfaces above in `src/contracts/site/siteRoutes.ts` (TSDoc on every export; segment lookup is a reverse search over the map).
- [ ] **Step 5:** Run the same test. Expected: PASS. Report the diff to the lead; do not commit.

## Task 2: Rename the routes

**Files:**
- Rename with `git mv`: the seven folders under `src/app/` (table in Global Constraints).
- Modify: `project.config.json` (`ui.routes` keys and file paths), `next.config.ts` (redirect `source`/`destination`), the `[slug]` and `[branch]` pages, `src/logic/services/loadServiceDetailPage.ts` (`listServiceDetailStaticParams` returns URL segments), `src/ui/components/templates/calculator/PickerTemplate.tsx` and `BranchTemplate.tsx`, `ContactsPageTemplate.tsx`, `ServiceDetailPageTemplate.tsx`, `src/ui/hooks/projects/projectsGalleryStateMath.ts`, `useProjectGalleryRoute.ts`, `src/logic/projects/loadProjectsPage.ts`, comments naming old paths, `content/site/navigation.json`, `content/home/home-hero.json`, `content/services/{services,bathroom,interior,exterior,stairs,stairs-reveal}.json`, `content/projects/projects.json`, `content/cross-page-whitelist.yaml`, docs (`docs/runbooks/{add-page,projects-gallery-media,exterior-deck-media}.md`, `docs/guides/seo-and-analytics.md`), and every test that asserts a URL (unit and `tests/e2e/`).

**Interfaces:**
- Consumes: Task 1 (`SITE_PATHS`, `servicePath`, `calculatorPath`, `serviceSlugFromSegment`, `calculatorIdFromSegment`).
- Produces: all routes live at the new paths; `generateStaticParams` of `uslugi/[slug]` and `kalkulator/[branch]` return URL segments; the pages translate the segment back with the two `…FromSegment` helpers and call `notFound()` on `undefined`.

- [ ] **Step 1:** Write the failing tests (`// spec: C15-1`, `C15-2`): a unit test that `listServiceDetailStaticParams()` returns exactly `banya, vatreshni, vanshni, stalbishta`; an e2e test in `tests/e2e/service-pages.spec.ts` that `/uslugi/banya` is 200 and `/services/bathroom`, `/uslugi/bathroom`, `/kalkulator/staircase`, `/contacts` are 404; and that `/kalkulator?category=bathroom` ends on `/kalkulator/banya` (`C15-1`).
- [ ] **Step 2:** Run the unit test (`pnpm exec vitest run tests/logic/services/loadServiceDetailPage.test.ts`). Expected: FAIL.
- [ ] **Step 3:** Rename the folders, then replace every public-path literal by the new path or, in code, by a call into `siteRoutes.ts`. In `next.config.ts` import the contract by relative path; if Next's config loader rejects it, write the literals with an inline `WHY` comment. Content JSON gets the final path strings. Keep `content/<id>/` folder names and all `*.json` ids unchanged.
- [ ] **Step 4:** Find leftovers: `rg -n "[\"'\`](/services|/calculator|/projects|/contacts|/price-list|/about-us|/privacy-policy)([/\"'\`?#]|$)" src tests content scripts next.config.ts project.config.json docs`. Expected: no hit except `/home` redirect text and prose that explains the old names (reword it).
- [ ] **Step 5:** Run `pnpm exec vitest run` (all unit tests) and `pnpm run lint:types`. Expected: PASS. Then run the e2e files that assert URLs if Playwright browsers are installed; if not, say so in the report.
- [ ] **Step 6:** Start `pnpm dev`, open `/uslugi`, `/uslugi/banya`, `/kalkulator`, `/kalkulator/banya`, `/proekti`, `/za-nas`, `/ceni`, `/kontakti`, `/poveritelnost` and the header and footer links. Expected: 200, no console error. Report; do not commit.

## Task 3: Per-route metadata (owner copy gate)

**Files:**
- Modify: `content/site/site-meta.json` (add `siteUrl` = `https://protiles.bg`, `documentDescriptions` with the same keys as `documentTitles`, `serviceDetails` for the four service pages), `src/contracts/site/siteMeta.ts`, `src/logic/site/parseSiteMeta.ts` (throws on a missing or empty field), `src/logic/site/loadSiteMeta.ts`, `src/app/layout.tsx`, each `page.tsx` that calls `loadDocumentTitle`, `src/logic/services/loadServiceDetailPage.ts` (`loadServiceDetailMetadataFromRoute`), the calculator pages.
- Create: `src/logic/site/buildRouteMetadata.ts`, `tests/logic/site/buildRouteMetadata.test.ts`.

**Interfaces:**
- Consumes: `SITE_PATHS`, `servicePath` (Task 1).
- Produces: `export function buildRouteMetadata(key: SiteDocumentTitleKey, path: string): Metadata`, returning `title`, `description`, `alternates.canonical = path`, `openGraph` (`title`, `description`, `url`, `siteName`, `locale: "bg_BG"`, `type: "website"`) and `twitter` (`card: "summary"`, title, description). `buildRootLayoutMetadata()` adds `metadataBase: new URL(siteUrl)`. Calculator pages add `robots: { index: false, follow: true }`.

- [ ] **Step 1:** Write the failing test (`// spec: C15-3`, `C15-4`, `C15-6`): for each key, `title.length <= 60`, `description.length <= 155`, canonical equals the path, `openGraph.locale === "bg_BG"`; calculator metadata has `robots.index === false`; `parseSiteMeta` throws when `siteUrl` or any description is empty (`// spec: C15-9`).
- [ ] **Step 2:** Run `pnpm exec vitest run tests/logic/site/buildRouteMetadata.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement the schema, parser, loader and `buildRouteMetadata`. Fill `site-meta.json` with the titles and descriptions of `.artefacts/seo/proposals.md` section 1, adapted to the new paths (the table there is a SUGGESTION: drop every claim that is not already in `content/`, such as „безплатен оглед“, unless the owner confirms it).
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5 (lead, not the implementer):** send the owner one list (route, title, description) and wait for his yes or edits. Edit `site-meta.json` to his words. Nothing is committed before that.

## Task 4: sitemap, robots, llms.txt

**Files:**
- Create: `src/app/sitemap.ts`, `src/app/robots.ts`, `public/llms.txt`, `tests/logic/site/crawlerFiles.test.ts`

**Interfaces:**
- Consumes: `SITE_PATHS`, `servicePath`, `loadSiteUrl()` (`src/logic/site/loadSiteUrl.ts`, returns the `siteUrl` string), `listPublishedProjectGallerySlugs()` (existing, `src/logic/projects/`).
- Produces: `sitemap(): MetadataRoute.Sitemap` (absolute URLs, no `priority`, no `changefreq`, no `lastmod`) and `robots(): MetadataRoute.Robots` (`rules: { userAgent: "*", allow: "/" }`, `sitemap: <siteUrl>/sitemap.xml`).

- [ ] **Step 1:** Write the failing test (`// spec: C15-5`, `C15-6`, `C15-8`): the sitemap equals home, `/uslugi`, the four service paths, `/proekti`, one `/proekti/<slug>` per published slug, `/za-nas`, `/kontakti`, `/ceni`, `/poveritelnost`, all prefixed with the site URL, and has no `/kalkulator` entry; robots allows `/` and names the sitemap; `public/llms.txt` contains every path of `SITE_PATHS` except the calculator and contains no `/services`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement both routes. `llms.txt` follows the draft in `.artefacts/seo/proposals.md` section 7: a title line, a one-line description, then a link list of the Bulgarian pages; nothing that is not on the site.
- [ ] **Step 4:** Run the test. Expected: PASS. In `pnpm dev`, open `/sitemap.xml`, `/robots.txt`, `/llms.txt`. Expected: all 200.

## Task 5: LocalBusiness JSON-LD

**Files:**
- Create: `content/site/local-business.json` (`legalOrTradeName`, `areaServed: ["Варна"]`, `openingHours`: Mon 07:00–16:00, Tue 07:30–16:00, Wed–Fri 07:00–16:00, Sat 09:00–14:00, Sun closed), its parser `src/logic/site/parseLocalBusiness.ts`, `src/logic/site/buildLocalBusinessJsonLd.ts`, `src/ui/components/atoms/site/JsonLdScript.tsx`, `tests/logic/site/buildLocalBusinessJsonLd.test.ts`
- Modify: `project.config.json` (`data` registry), `src/app/page.tsx`, `src/app/kontakti/page.tsx`

**Interfaces:**
- Produces: `export function buildLocalBusinessJsonLd(phone: string | undefined): Record<string, unknown>` (`@type: "HomeAndConstructionBusiness"`, `name` from site meta, `url` from `siteUrl`, `areaServed`, `openingHoursSpecification`, `telephone` only when `phone` is non-empty); `export function JsonLdScript(props: { data: Record<string, unknown> }): ReactElement` (a `<script type="application/ld+json">` whose text is `JSON.stringify(data)` with every `<` replaced by `<`). The phone is read the way the contacts loader reads `NEXT_PUBLIC_CONTACT_PHONE` today.

- [ ] **Step 1:** Write the failing test (`// spec: C15-7`): with `undefined` and with `""` the result has no `telephone` key; with a phone it has one; there is no `streetAddress`, `address`, `aggregateRating`, `review`; the opening hours equal the owner's list; `JSON.parse` of the script text round-trips a string containing `</script>`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement the parser, builder and atom; render `<JsonLdScript>` next to the template in the Home and Contacts `page.tsx`.
- [ ] **Step 4:** Run the test. Expected: PASS. Run `pnpm dev`, view the page source of `/` and `/kontakti`. Expected: one JSON-LD block each.

## Task 6: Docs and final check

**Files:**
- Modify: `docs/guides/seo-and-analytics.md` (replace the "Not implemented" table with what now exists and what still waits: Search Console, Bing Webmaster Tools, Google Business Profile, real reviews, decking route, `PLAN.md` section 7 stays the owner's list).

- [ ] **Step 1:** Update the guide. Run `pnpm run check:stop`. Expected: PASS.
- [ ] **Step 2:** Run `pnpm run build`. Expected: PASS and the route list shows only Bulgarian paths. Open the built `/` page source: one `<title>`, one description, one canonical, Open Graph tags, one JSON-LD block.
- [ ] **Step 3:** Report to the lead with the output of both commands; the lead decides on the final branch review (Opus) and the commit.

---

## Self-review

- **Spec coverage:** spec item 0 (URLs) → Tasks 1, 2; 1 → 3; 2 → 4; 3 → 5; 4 → 4; owner copy gate → Task 3 step 5; Out of scope items have no task, on purpose.
- **Not in the plan:** Google Business Profile, Facebook, Search Console, the decking route, the gallery photos (the owner's, or later).
- **Open risk:** Task 2 touches about 45 files and the e2e files cannot run here until Playwright browsers are installed; the lead checks that in the first report.

---

## Execution notes (2026-12-17, what changed against this plan)

All six tasks are done and uncommitted; the decision is `ADR-0041`.

- **Sitemap and robots** are route handlers (`src/app/sitemap.xml/route.ts`,
  `src/app/robots.txt/route.ts`), bodies in `src/logic/site/buildCrawlerFiles.ts`,
  not `sitemap.ts` / `robots.ts`: `app-no-logic` (a gate) lets only page,
  layout and route files call logic.
- **JSON-LD** is rendered by `HomePageTemplate` and `ContactsPageTemplate`
  (`jsonLd` prop), not in the pages: pages may not import atoms. The atom is
  `src/ui/components/atoms/JsonLdScript.tsx` (no `site/` subfolder exists).
- **`siteMeta.serviceDetails`** is typed `Record<string, …>` to avoid a
  contract import cycle; the parser checks all four slugs.
- **Task 3 owner copy gate** was replaced by the owner's instruction to decide
  alone: copy written only from facts already in `content/`, listed in the
  task report. Home uses `title.absolute`.
- **Task 2 extras:** `loadServiceDetailMetadataFromRoute` maps the URL segment
  to the slug first (found in review); service `calculatorHref` values point
  straight at `/kalkulator/<segment>`.
- **Still open:** e2e run before push, exact business name, service radius
  ("20 км" stays in the old site description), Google Business Profile,
  Search Console, decking route, gallery photos with Bulgarian slugs.
