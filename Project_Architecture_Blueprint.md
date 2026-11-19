---
kind: standard
id: project-architecture-blueprint
title: "Project architecture blueprint"
status: active
created: 2026-11-20
updated: 2026-11-20
owner: human
---

## Project architecture blueprint

Snapshot of how Stefanov ProTiles is built, taken from the tree on
**2026-11-20**. Short rules stay in
[ARCHITECTURE.md](ARCHITECTURE.md) and
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md). This file is the
longer map: boundaries, data flow, extension points, and the checks that keep
them.

Detected stack: **Next.js 16 App Router**, **React 19**, **TypeScript** (strict),
**Tailwind CSS 4** plus hand-written CSS tokens, **pnpm**, **Node 26**. No .NET,
Java, Angular, Python, or Flutter application code.

Detected shape: a **layered monolith** (Data → Logic → Contracts ← UI) with
**Atomic Design** inside the UI column. One Node process serves HTML and one
HTTP API. Calculator branches are data, not extra services.

## 1. Architectural overview

The site is a marketing and estimate product for one company. Public copy is
Bulgarian and lives only in `content/*.json`. TypeScript, CSS, and docs are
English.

Guiding principles visible in the tree:

- **The page is the only seam.** `src/app/<slug>/page.tsx` calls one loader and
  renders one template. It does not parse JSON and it does not own layout
  chrome.
- **Downward imports only.** Pages may use Logic and templates. Templates,
  organisms, molecules, and atoms never import Logic. Logic never imports UI.
  Shared types live in `src/contracts/`.
- **URL owns folders.** Eight slugs (`home`, `services`, `projects`,
  `price-list`, `calculator`, `about-us`, `contacts`, `privacy-policy`) repeat
  under `content/`, `src/app/`, `src/logic/`, `src/contracts/`, and route-scoped
  UI. Code used on every route is `site/`. Code used on two or more routes, but
  not all, is `shared/`.
- **Boundaries are checked**, not conventional. Dependency-cruiser, ESLint,
  layout scripts, and Vitest gates fail the build when a layer is crossed.
- **Copy and rules stay apart.** Changing a sentence does not require a
  component edit. Changing an estimate rule does not require a JSON-only edit
  unless the rule is data.

Hybrid notes: this is not Clean Architecture with ports for every use case, and
not microservices. Contracts play the role of the shared model. `readContentJson`
is the single file-system port into Data. The inquiry webhook is the only
outbound integration.

## 2. Architecture visualization

### System context

```mermaid
flowchart LR
  visitor[Visitor browser]
  site[Stefanov ProTiles Next.js]
  content[content JSON on disk]
  media[public/media AVIF]
  webhook[Owner HTTPS webhook]

  visitor -->|HTML and fetch /api/inquiry| site
  site -->|readContentJson| content
  site -->|static files| media
  site -->|POST validated inquiry| webhook
```

### Containers

One deployable Node app (Vercel build is `pnpm run build`).

| Container       | Where                               | Talks to                                                     |
| --------------- | ----------------------------------- | ------------------------------------------------------------ |
| App Router HTML | `src/app/**/page.tsx`, `layout.tsx` | Logic loaders, UI templates                                  |
| Request proxy   | `src/proxy.ts`                      | `buildContentSecurityPolicy`                                 |
| Inquiry route   | `src/app/api/inquiry/route.ts`      | `processInquirySubmission`                                   |
| Logic           | `src/logic/**`                      | `content/`, contracts, `fetch` for the webhook               |
| Client UI       | `src/ui/**`                         | Contracts, `fetch("/api/inquiry")`, `localStorage` for theme |

### Component dependency (as enforced)

```mermaid
flowchart TB
  data[content JSON]
  logic[src/logic]
  contracts[src/contracts]
  page[src/app page or route]
  template[templates]
  organism[organisms]
  molecule[molecules]
  atom[atoms]
  hooks[src/ui/hooks]
  css[src/ui/CSS]

  data --> logic
  logic --> contracts
  page --> logic
  page --> template
  template --> organism
  template --> molecule
  template --> atom
  organism --> molecule
  organism --> atom
  organism --> hooks
  molecule --> atom
  hooks --> contracts
  template --> contracts
  organism --> contracts
  molecule --> contracts
  atom --> contracts
  page --> css
```

UI does not point at `content/` or `src/logic/`. Contracts do not point at Logic
or UI. There is no barrel `index.ts`.

### Request data flow (marketing page)

```mermaid
sequenceDiagram
  participant Browser
  participant Proxy as proxy.ts
  participant Layout as layout.tsx
  participant Page as page.tsx
  participant Logic as loadXPage
  participant JSON as content JSON
  participant Template as XPageTemplate

  Browser->>Proxy: GET /services
  Proxy->>Layout: x-nonce plus CSP
  Layout->>Logic: loadSiteMeta and loadSiteChrome
  Logic->>JSON: readContentJson
  Page->>Logic: loadServicesPage
  Logic->>JSON: readContentJson
  Page->>Template: view model props
  Template-->>Browser: HTML inside main
```

Public `/` is `src/app/home/page.tsx`. `next.config.ts` rewrites `/` to `/home`
and permanently redirects `/home` to `/`. There is no `src/app/page.tsx`.

## 3. Core architectural components

### Data (`content/`)

- **Purpose:** user-facing strings, numbers, URLs, media paths. No functions.
- **Structure:** nine folders only — `site/` plus the eight slugs
  ([ADR-0002](docs/decisions/ADR-0002-content-layer-folder-layout.md)). No loose
  JSON at the `content/` root. Registry of paths: `project.config.json` →
  `data`.
- **Interaction:** only `src/logic/shared/readContentJson.ts` reads these files
  (`readFileSync` + `JSON.parse`), and only for paths that start with
  `content/` and do not contain `..`.
- **Evolution:** a new sentence is a JSON edit. A file owned by one slug may be
  read by another loader only after a row in
  `content/cross-page-whitelist.yaml` (home already reads services and projects
  JSON). A tenth top-level folder needs a new ADR.

### Logic (`src/logic/`)

- **Purpose:** load, validate, assemble view models, recompute estimates, accept
  inquiries. Plain TypeScript. No React.
- **Structure:** `<slug>/` for one route, `site/` for every route (chrome, meta,
  CSP string), `shared/` for infrastructure and multi-route loaders
  (`readContentJson`, pricing catalog, gallery file listing, safe hrefs).
- **Interaction:** returns contract types. Throws when required JSON fields are
  missing or empty. Inquiry delivery uses an injectable `fetch` so tests do not
  hit the network.
- **Evolution:** new route → `load<Slug>Page` plus parsers next to it. Do not
  put Bulgarian literals here.

### Contracts (`src/contracts/`)

- **Purpose:** view models and pure functions shared by Logic and UI. No I/O.
- **Structure:** same `site/` / `shared/` / `<slug>/` test as Logic. Calculator
  estimate math (`estimateFlow*` and related modules) lives here so both the
  server recompute and the client wizard share one implementation.
- **Interaction:** imported by Logic, pages (only via types if needed), hooks,
  and components. Never imports `src/logic`, `src/ui`, or `src/app`.
- **Evolution:** a new prop on a template starts as a field on the view model,
  then the loader fills it, then the template reads it.

### UI components (`src/ui/components/`)

- **Purpose:** render props. No `fs`, no `process.env`, no `content/` reads.
- **Structure:**
  - `atoms/` — one element, flat (60-line cap).
  - `molecules/` — flat, plus `molecules/calculator/`, `molecules/services/`,
    `molecules/projects/`, `molecules/about-us/`.
  - `organisms/{site|shared|<slug>}/` — a whole block; may be a client component
    that calls hooks.
  - `templates/{site|<slug>}/` — arrange organisms, no real copy, no state.
- **Interaction:** import direction is page → template → organism → molecule →
  atom. `ServicesGrid` is an organism under `services/` that the home template
  also renders (`variant="home"`), because the block is shared by two routes
  and the home template is allowed to import organisms.
- **Evolution:** do not add a universal component with more than five props or
  variants before the third use. Do not name an organism like a page
  (`…PageBody`).

### Hooks (`src/ui/hooks/`)

- **Purpose:** client state and effects.
- **Structure:** `site/` (theme, mobile nav), `contacts/` (`useInquiryForm`),
  `projects/` (gallery), `shared/` (`useBeforeAfterSlider`), `calculator/`
  (one wizard; entry `useCalculatorFlow.ts`).
- **Interaction:** types from contracts. Inquiry hook `fetch`es
  `/api/inquiry`. Theme choice is `localStorage` key `stefanov-theme`.
- **Evolution:** calculator branch differences stay in JSON. New behavior for
  one URL goes under that slug; behavior for every page goes under `site/`.

### CSS (`src/ui/CSS/`)

- **Purpose:** all presentation. The only PascalCase folder under `src/`. No
  `.ts` / `.tsx` here. No per-route CSS tree.
- **Structure:** `globals.css` entry; `tokens/primitives.css` →
  `tokens/themes.css` (light/dark semantic) → `tokens/scale.css`; component
  rules in `site/*.css` and `projects/`.
- **Interaction:** component `className` strings match selectors. Site CSS reads
  semantic tokens, not hex and not `--primitive-*`.
- **Evolution:** a color change is a semantic token in `themes.css`. Unused
  selectors fail `lint:css-unused`.

### App shell and routes (`src/app/`)

- **Purpose:** Next.js routing only.
- **Structure:** `layout.tsx` loads site meta and chrome, sets fonts (Inter,
  Playfair Display, latin + cyrillic), renders `ThemeBootInlineScript` and
  `SiteShellTemplate`. Each slug has `page.tsx`. Detail routes:
  `services/[slug]/page.tsx` (`dynamicParams = false`) and
  `projects/[slug]/page.tsx`. `not-found.tsx` loads copy through
  `src/app/home/actions.ts` so the 404 file does not import Logic itself.
- **Interaction:** header and footer sit **outside** `<main id="main">`. Active
  nav uses `usePathname()` inside the header, not a `currentPath` prop from
  each page.
- **Evolution:** a new marketing URL is a folder under `app/` that mirrors into
  logic, contracts, and a template. `app/api/` is not a page slug.

### HTTP door (`src/app/api/inquiry/route.ts`)

- **Purpose:** HTTP boundary only: `Content-Type`, body size
  (`INQUIRY_MAX_BODY_BYTES`), `JSON.parse`, status mapping.
- **Interaction:** `parseInquiryJson` and `processInquirySubmission` in
  `src/logic/contacts/`. No templates, no domain rules in the route.
- **Evolution:** a new endpoint is `app/api/<segment>/route.ts` plus logic under
  the owning slug. Do not add `src/api/`.

## 4. Layers and dependencies

| From            | May import                              | Must not import          |
| --------------- | --------------------------------------- | ------------------------ |
| `src/app`       | `src/ui` templates, `src/logic` loaders | `content/` as a module   |
| `src/ui`        | `src/contracts`                         | `src/logic`, `content/`  |
| `src/logic`     | `src/contracts`, `readContentJson`      | `src/ui`, React          |
| `src/contracts` | other contracts                         | logic, ui, app, Node I/O |

`project.config.json` is the path registry for tooling (routes, data files, UI
folders). Dependency-cruiser (`.dependency-cruiser.cjs`) is the graph check;
this blueprint does not restate its rule names.

Known, intentional exceptions:

- **Server action:** `src/app/home/actions.ts` calls `loadNotFoundPage` so
  `not-found.tsx` stays off a direct Logic import. Not a general UI→Logic path.
- **Home reads other slugs' JSON** only via the cross-page whitelist.
- **Calculator** is one stack; `?category=` selects a branch. Old
  `/calculator/<branch>` URLs redirect to that query.
- **Atoms and molecules** are mostly flat; calculator, services, projects, and
  about-us molecules are the grouped subtrees that exist because those files
  shipped.

No dependency-injection container. Test seams are function arguments
(`env`, `fetchImpl`) on inquiry processing, not a framework injector.

## 5. Data architecture

There is no database and no ORM. The domain model is JSON documents plus
TypeScript view models.

| Concern       | Implementation                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site identity | `content/site/site-meta.json` → `parseSiteMeta` / `loadSiteMeta`. Layout title template uses `siteName`; per-route titles use `loadDocumentTitle`. Do not hardcode the site name in `layout.tsx`.                                                             |
| Chrome        | `navigation.json`, `footer.json`, `chrome-ui.json` → `loadSiteChrome` → `SiteChromeViewModel`.                                                                                                                                                                |
| Inner heroes  | `content/site/page-hero.json` via `parsePagesData`. Home uses `Hero` and `content/home/home-hero.json`, not `PageHero`.                                                                                                                                       |
| Prices        | Single catalog `content/site/list-of-prices.json` plus `pricing-display-labels.json`. Price-list page and calculator both consume it through `src/logic/shared/`.                                                                                             |
| Services      | `content/services/services.json` and one JSON per detail slug (`bathroom`, `interior`, `exterior`, `stairs`).                                                                                                                                                 |
| Projects      | Manifest JSON plus image files discovered by `listProjectGalleryImages.ts` under `public/media/projects/`.                                                                                                                                                    |
| Calculator    | `content/calculator/calculator-page.json` and one flow JSON per branch. Answers are a client structure (`FlowAnswers`). `estimateFlow` is pure. Server `recomputeEstimate` runs again when an inquiry includes calculator fields.                             |
| Inquiry       | Payload type in Logic; visitor-facing error strings in `content/contacts/contacts.json`, mapped by `mapInquiryFormErrorMessage`.                                                                                                                              |
| Validation    | Parsers throw on missing or empty required strings (`assertContentStrings`, `assertJsonRecord`). Inquiry field rules return `400` `validation_failed` with `fieldErrors`. Honeypot `companyWebsite` returns a success-shaped `accepted` and does not deliver. |
| Cache         | No application cache. HTML is dynamic per request because the CSP nonce changes ([ADR-0005](docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md)).                                                                                                         |

Mapping pattern: `readContentJson` returns `unknown` → `parse*` narrows →
`load*` or `assemble*` returns the contract. UI receives the finished props.

## 6. Cross-cutting concerns

### Authentication and authorization

No user accounts, sessions, or role checks. The security boundary is the public
site versus server-only secrets.

- `INQUIRY_WEBHOOK_URL` is read only in Logic. It must be `https`. It is not a
  `NEXT_PUBLIC_` variable.
- `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_PHONE` are public contact
  display values. Empty values hide the row; they are not credentials.
- UI ESLint forbids `process.env` in components.
- CSP: `src/proxy.ts` creates 16 random bytes, base64-encodes them, and sets
  `Content-Security-Policy` and `x-nonce` on the request (so Next can nonce its
  scripts) and on the response. `script-src` is `'self'`, the nonce, and
  `'strict-dynamic'` (plus `'unsafe-eval'` only when `NODE_ENV` is
  development). `style-src` keeps `'unsafe-inline'` because Motion and React
  `style` attributes cannot carry nonces.
- `next.config.ts` sets `X-Frame-Options: DENY`, `nosniff`, a strict referrer
  policy, a locked-down Permissions-Policy, and `poweredByHeader: false`. It
  does not set CSP.
- `ThemeBootInlineScript` reads `x-nonce` via `headers()` and puts it on the
  inline theme script so the first paint matches the saved theme.

### Error handling and resilience

- Content errors fail the render (thrown parser errors). That is deliberate:
  broken copy should not ship as a blank section.
- Inquiry outcomes are machine codes, not thrown HTTP objects:

  | Status | `message`              | When                            |
  | ------ | ---------------------- | ------------------------------- |
  | 415    | `invalid_content_type` | Not JSON                        |
  | 413    | `payload_too_large`    | Body over the byte cap          |
  | 400    | `invalid_body`         | JSON parse failure              |
  | 400    | `validation_failed`    | Field or consent rules          |
  | 503    | `not_configured`       | Webhook URL missing             |
  | 502    | `delivery_failed`      | Webhook HTTP or network failure |
  | 504    | `delivery_timeout`     | Webhook exceeded 10 seconds     |
  | 200    | `accepted`             | Delivered, or honeypot          |

- `logInquiryServerEvent` writes one `console.error` line with code and HTTP
  status. It does not log the webhook URL, email, phone, or message.
- No retry loop and no circuit breaker. One POST, then a status the form maps
  to visitor copy.
- Unknown service detail slugs: `dynamicParams = false` and `notFound()`.

### Logging and monitoring

Server inquiry failures are the `[inquiry]` console line for the host log
viewer (Vercel function logs). There is no product metrics SDK, tracing
exporter, or analytics pipeline in the application code. SEO and analytics
notes for editors live in `docs/guides/seo-and-analytics.md`.

### Validation

| Layer         | Owns                                                                |
| ------------- | ------------------------------------------------------------------- |
| Route         | Content-Type, size, JSON syntax                                     |
| Logic parsers | Required content fields                                             |
| Logic inquiry | Consent, field shape, https webhook, server-side estimate recompute |
| Contracts     | Pure answer parsing and error-code → label map                      |
| Hook          | Client submit state; server remains the authority                   |

### Configuration

- Tooling paths: `project.config.json`.
- Runtime secrets: `.env.local` locally (from `.env.example`); host env in
  production. Owner-only material stays under gitignored `.USER/`.
- Feature flags: none. Calculator category is a query param sanitized by
  `sanitizeCalculatorCategory`; an unknown value redirects to `/calculator`.
- Theme: client `localStorage`, default `system`, resolved to `data-theme` on
  `<html>`.

## 7. Service communication

There is one inbound HTTP API and one outbound webhook.

- **Inbound:** `POST /api/inquiry`, `Content-Type: application/json`, body
  produced by `useInquiryForm`. Response JSON is `{ message, fieldErrors? }`.
  No version prefix. No service discovery.
- **Outbound:** `deliverInquiryToWebhook` POSTs a field subset to
  `INQUIRY_WEBHOOK_URL` with a 10 second timeout. Protocol is HTTPS JSON.
- **In-process:** pages call loaders synchronously (home, most marketing pages)
  or as an async server component when search params or route params are
  promises (calculator, service detail).
- **Client channels:** calculator final step builds `tel`, WhatsApp, and Viber
  URLs from contracts (`contactChannelUrls`). Those are browser navigations,
  not server calls.
- **Static assets:** product rasters are AVIF under `public/media/`
  ([ADR-0004](docs/decisions/ADR-0004-raster-images-avif-only.md)). `MediaImage`
  uses `next/image` with `unoptimized` so Next does not re-encode a finished
  AVIF. Load tiers: `critical`, `near-fold`, `masonry`, `lazy`.

## 8. Technology-specific patterns

### Next.js (App Router)

- Root layout is the document shell only: fonts, metadata from Logic, theme
  boot, site chrome.
- Marketing HTML is dynamic because each response needs a new nonce. Static
  generation of those documents was explicitly dropped in ADR-0005. Service
  detail still exports `generateStaticParams` for the known slugs while the
  document render stays dynamic via `headers()` in the shell.
- Metadata: `export const metadata` in the layout (default title and
  description); `generateMetadata` on pages returns `{ title }` and the layout
  template appends the site name.
- `reactStrictMode: true`. No parallel `pages/` router.

### React

- Server Components by default. `"use client"` is on hooks and the organisms
  that need state (inquiry, calculator workspace, mobile nav, theme menu,
  galleries).
- State is local hook state, not a global store. Calculator flow state is
  composed inside `useCalculatorFlow` (answers, navigation, handlers, derived
  estimate, effects). There is no Redux, Zustand, or React Query.
- Side effects: theme sync, mobile nav, gallery preload, inquiry `fetch`,
  Motion transitions in the calculator and the before/after slider.
- Rendering: templates are pure arrangements. Data fetching for pages happens
  in the server page, not in `useEffect`.
- Composition: Atomic levels plus a `variant` prop where one organism serves
  two routes (`ServicesGrid`, `CtaBanner`). That is the existing reuse
  mechanism; do not invent a second variant system.

### Node

- Loaders use synchronous `fs` at request time. That matches dynamic rendering
  and keeps parsers simple.
- The webhook client is global `fetch` with an injected implementation in
  tests.
- Package manager and engine pins are exact (see
  [docs/standards/tech-stack.md](docs/standards/tech-stack.md)): Node
  `26.13.1`, pnpm `12.18.0`, Next `16.4.6`, React `19.3.1`, TypeScript `6.0.3`.

### Tailwind CSS 4

Tokens and component CSS are the design system. Tailwind is in the toolchain;
component rules live in `src/ui/CSS/site/` rather than utility-only markup.
Visual inventory: `DESIGN-SYSTEM.md`.

## 9. Implementation patterns

### Interface design

- View models are exported types (`HomePageViewModel`, `SiteChromeViewModel`,
  …), not classes.
- Parsers accept `unknown` and return a contract. Shared record checks live in
  `src/contracts/shared/assertJsonRecord.ts` so Logic parsers do not clone the
  same guard.
- Calculator rules are small modules (`estimateFlowCollect`,
  `estimateFlowTotals`, `estimateFlowNavigation`, stair and tile adjustments)
  instead of one god function. Do not merge them only to satisfy a line count.

### Service / loader pattern

A page loader reads paths, parses, and returns one view model. It does not
render. Example shape: `loadHomePage` reads five JSON files (including two
whitelisted cross-page files), parses each, then `assembleHomePageViewModel`.

Inquiry processing is the long-running case: validate, optional honeypot
short-circuit, require webhook, recompute calculator lines on the server, POST,
map failure to a status. `fetch` and `env` are parameters with production
defaults.

### Repository pattern

Not used. `readContentJson(relativePath)` is the only data gateway. Gallery
images are listed from `public/media/projects/` in
`listProjectGalleryImages.ts`, still inside Logic.

### HTTP handler pattern

The route checks the envelope. Logic checks the domain. The route maps
`result.ok` to `NextResponse.json`. Parse errors become `400` `invalid_body`.

### Domain rules

Estimate math is a pure function of flow definition, catalog, labels, and
answers (`estimateFlow`). The client shows that result live. The server runs
`recomputeEstimate` before webhook delivery so the submitted total is not
trusted from the browser alone (`calculatorClientTotal` is an input to the
recompute, not the stored authority).

### Client form pattern

`useInquiryForm` builds the JSON body, posts it, and maps status codes through
`mapInquiryFormErrorMessage` and the labels object that arrived as props from
the contacts loader. Calculator handoff query params are parsed with
`parseCalculatorHandoff` from contracts, not by re-importing Logic.

## 10. Testing architecture

| Band              | Tool                                                 | What it locks                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and contract | Vitest under `tests/`                                | Parsers, estimate, inquiry, hooks, UI helpers. Path mirrors source (`tests/logic/...`).                                                                                               |
| Layout gates      | `tests/gates/` plus `scripts/check-*.ts`             | Slug lists, app routes, logic layout, contracts layout, template pairing, frontmatter, dependency graph.                                                                              |
| Audits            | `tests/audit/`                                       | Content localization, design tokens, markdown links, frontmatter backlinks.                                                                                                           |
| Coverage floor    | `pnpm run test:coverage` then `check-coverage-floor` | 75% lines on `src/logic/**`, `src/contracts/**`, and the check scripts named in policy. Calculator-only percentages in the testing standard are proposed, not a separate CI gate yet. |
| Assertion floor   | `check:test-assertion-floor`                         | `it(` / `expect(` counts in tracked `tests/**/*.test.ts` must not drop versus `HEAD`. New files are allowed. No owner-approve step.                                                   |
| Browser           | Playwright `tests/e2e/` after `pnpm run build`       | CSP headers and interactive UI (theme, nav, calculator, inquiry).                                                                                                                     |
| Duplication       | jscpd                                                | Cloned parser and CSS blocks fail the gate; the fix is a shared helper, not a higher threshold.                                                                                       |
| Bypass            | `check-bypass-annotations`                           | New `eslint-disable`, `@ts-expect-error`, cruise ignores, and knip ignores need an allowlist row. Agents do not edit that allowlist.                                                  |

Test doubles: pass `fetchImpl` into inquiry delivery. Content tests use fixture
JSON or the real `content/` files, depending on the suite. Do not delete or
weaken a test to make a gate pass.

Frozen approved tests in `tests/manifest.lock.json` must not be edited. Adding
a new test file is allowed.

## 11. Deployment architecture

- **Build:** `pnpm run build` removes `.next` and runs `next build`.
- **Host decision:** Vercel, build command locked in `vercel.json` to
  `pnpm run build`. Do not point the host at `pnpm run check`.
- **Quality:** GitHub Actions `.github/workflows/quality-gate.yml` and Husky
  pre-commit and pre-push all run full `pnpm run check` (tier 2: checks, one
  production build, e2e). `pnpm run check:commit` is tier 1 only and is not the
  git hook.
- **Runtime:** Node 26.x, Corepack pnpm `12.18.0`. `pnpm start` / `next start`
  is the generic Node server; the repo does not currently define a `start`
  script because Vercel runs the build.
- **Environments:** production env vars match `.env.example`. Preview versus
  production branch mapping and rollback steps are not specified beyond the
  host's own redeploy. See `docs/runbooks/deployment.md`.
- **Caching tradeoff:** no static HTML CDN cache for public pages, in exchange
  for a per-request script nonce.
- **Containers:** none. No Kubernetes, no docker-compose in the product path.

## 12. Extension and evolution

### Add a marketing page

1. `content/<slug>/*.json` (only if this is a new top-level slug — that needs an
   ADR; otherwise extend the owning folder).
2. `src/logic/<slug>/load<Slug>Page.ts` and parsers.
3. `src/contracts/<slug>/<slug>Page.ts` view model.
4. `src/ui/components/templates/<slug>/<Slug>PageTemplate.tsx`.
5. Organisms and hooks only when a block needs them, under `<slug>/`, `shared/`,
   or `site/` by the route test.
6. `src/app/<slug>/page.tsx`: `generateMetadata` via `loadDocumentTitle`, default
   export renders the template with the loader result.
7. Register the route in `project.config.json` `ui.routes`.
8. Detail URLs use `app/<slug>/[slug]/page.tsx` and keep JSON under the parent
   content folder.

Checklist narrative: `docs/runbooks/add-marketing-page.md`.

### Add a calculator branch or option

Edit `content/calculator/<branch>.json` and tests. Add TypeScript only for a new
option kind or estimate rule. Do not create `hooks/calculator/bathroom/` or a
second workspace organism. Folder size caps for calculator paths are in
[ADR-0001](docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
and `docs/standards/eslint-size-limits.md`.

### Modify safely

- Move a file when it fails the site / shared / slug test. Do not add a
  `utils/` folder.
- Renaming a public slug touches every layer that mirrors `app/`.
- Deprecation of a URL is a redirect in `next.config.ts` (see calculator branch
  paths).
- Cross-page JSON reads need a whitelist row before the loader change.

### Integrate an external system

Follow the inquiry shape: thin `app/api/<segment>/route.ts`, domain function in
`src/logic/<owner>/`, secrets only in server env, https assertion, status codes
in Logic, visitor copy in `content/`, no URL or PII in logs. The adapter is the
Logic module (`deliverInquiryWebhook`), not a component.

## 13. Architectural pattern examples

### Page seam

`src/app/home/page.tsx` loads the view model and spreads it onto the template.
The template file arranges organisms and contains no copy of its own.

```tsx
export default function HomePage(): ReactElement {
  return <HomePageTemplate {...loadHomePage()} />;
}
```

```tsx
export function HomePageTemplate(props: HomePageViewModel): ReactElement {
  return (
    <>
      <Hero {...props.hero} />
      <TrustStrip {...props.trust} />
      <ServicesGrid variant="home" {...props.services} />
    </>
  );
}
```

### Single data port

```ts
export function readContentJson(relativePath: string): unknown {
  const normalized = relativePath.replace(/\\/g, "/");
  assertUnderContentRoot(normalized);
  const underContent = normalized.slice("content/".length);
  const file = join(process.cwd(), "content", underContent);
  return JSON.parse(readFileSync(file, "utf8")) as unknown;
}
```

### HTTP door versus domain

The route rejects a non-JSON content type with 415, then:

```ts
const payload = parseInquiryJson(body);
const result = await processInquirySubmission(payload);
```

Domain decisions (consent, honeypot, webhook, recompute) stay in
`processInquirySubmission`.

### Pure estimate shared by client and server

```ts
export function estimateFlow(
  flow: FlowDefinition,
  catalog: CalculatorCatalog,
  labels: CalculatorDisplayLabels,
  answers: FlowAnswers,
): Estimate {
  const normalized = coerceExclusiveGroupSelections(flow, answers);
  const measures = buildMeasures(flow, normalized);
  const lastStepIndex = resolveLastStepIndex(flow, normalized);
  const lines = collectEstimateLines({
    flow,
    catalog,
    labels,
    answers: normalized,
    measures,
    lastStepIndex,
  });
  return buildEstimateResult(lines, labels);
}
```

No React and no `fs` in that module. The same function is what the client
wizard and the server recompute both rely on.

### CSP nonce at the edge of the app

```ts
export function proxy(request: NextRequest): NextResponse {
  const nonce = createRequestNonce();
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV === "development",
  });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);
  return response;
}
```

### Client call into the API

`useInquiryForm` posts to `/api/inquiry` and parses the body with
`parseInquiryApiResponse` from contracts. It does not import
`src/logic/contacts/`.

## 14. Architectural decision records

Authoritative text is `docs/decisions/`. Summary of what the code does because
of each decision:

| ADR  | Choice                                                                                  | Consequence in the tree                                                                                                         |
| ---- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 0001 | One calculator wizard; branch data in JSON; higher ESLint caps only on calculator globs | No per-branch component folders. Caps are folder-specific and must stay after the generic size rules in the flat ESLint config. |
| 0002 | Nine `content/` folders; cross-page reads whitelisted                                   | Loaders cannot quietly open another route's JSON.                                                                               |
| 0003 | `app` / `logic` / `contracts` / `ui`; slug, `site`, `shared`; `/` is `app/home`         | Folder grammar and import direction used everywhere above.                                                                      |
| 0004 | Product rasters are AVIF; SVG icons are out of that rule                                | `public/media/` photography is `.avif`. `MediaImage` does not ask Next to re-encode.                                            |
| 0005 | Per-request CSP nonce; dynamic HTML                                                     | `src/proxy.ts`, nonce on the theme script, no static marketing HTML cache.                                                      |
| 0006 | Knowledge-memory protocol and README Incident/Trap lines                                | Agent workflow. Not a runtime component.                                                                                        |

Style choices that were rejected and are still visible as constraints:

- `'unsafe-inline'` in `script-src` (broke the XSS goal; nonce replaced it).
- A second wizard per calculator branch (rejected; JSON carries the branch).
- Hash-only CSP for the theme script (blocked Next inline bootstrap and left
  the page unhydrated).
- Duplicate price lists per page (one `list-of-prices.json`).

## 15. Architecture governance

| Mechanism                                                                                                           | Role                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run check`                                                                                                    | Full gate: lint, types, architecture scripts, audits, coverage floor, one production build, Playwright.                                                               |
| Dependency-cruiser                                                                                                  | Layer and atomic import direction.                                                                                                                                    |
| ESLint                                                                                                              | Strict, zero warnings. File and function caps. Import restrictions. No new suppressions without an allowlist row.                                                     |
| Stylelint and token audit                                                                                           | CSS tokens and unused selectors.                                                                                                                                      |
| `check:app-routes`, `check:logic-layout`, `check:contracts-layout`, `check:template-routes`, `check:content-layout` | Folder grammar matches ADR-0002 and ADR-0003.                                                                                                                         |
| Frontmatter validator                                                                                               | Every tracked `.md` except README, `AGENTS.md`, and listed exemptions. `related` links are two-way.                                                                   |
| Knip                                                                                                                | Unused exports.                                                                                                                                                       |
| jscpd                                                                                                               | Copy-paste clones.                                                                                                                                                    |
| Husky                                                                                                               | pre-commit and pre-push run the full gate.                                                                                                                            |
| CI                                                                                                                  | Same `pnpm run check` on push and pull request.                                                                                                                       |
| Docs                                                                                                                | ADR for expensive decisions (`docs/standards/decisions.md`). `ARCHITECTURE.md` for the short map. `TREE.md` for folders. `UI-LOGIC-DATA.md` for the column narrative. |

Review practice in-repo is the gate, not a separate architecture board. A
change that needs a new top-level `content/` directory, a new page slug, or a
change to CSP rendering is an ADR update plus the code.

Agent constraints that protect the architecture (not runtime): do not edit
safeguard configs to clear a failure; do not use `--no-verify`; Bulgarian copy
stays in JSON.

## 16. Blueprint for new development

### Where to start

| Task                            | First file                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------- |
| Wording, price, or URL          | `content/<owner>/….json`                                                     |
| New public route                | `src/app/<slug>/page.tsx` and the four companions in section 12              |
| New section on an existing page | Contract field → loader → organism → template slot                           |
| Client interaction              | `src/ui/hooks/<site\|shared\|slug>/` and mark the organism `"use client"`    |
| Visual change                   | semantic token, then `src/ui/CSS/site/`                                      |
| New HTTP integration            | `src/app/api/<segment>/route.ts` + `src/logic/`                              |
| Estimate rule                   | `src/contracts/calculator/` and a Vitest under `tests/contracts/calculator/` |

### File templates

#### Page

```tsx
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("<slug>") };
}

export default function ExamplePage(): ReactElement {
  return <ExamplePageTemplate {...loadExamplePage()} />;
}
```

#### Loader

```ts
export function loadExamplePage(): ExamplePageViewModel {
  return parseExamplePage(readContentJson("content/<slug>/<file>.json"));
}
```

#### Template

Function component. Props are the view model. JSX is organisms only.

### Pitfalls

- Importing Logic from a component, or reading JSON from a component.
- Putting Bulgarian strings in TSX.
- Adding `app/page.tsx` for `/`.
- Putting code in `site/` because the JSON file is under `content/site/`.
  Placement follows which routes execute the code.
- Reusing `Hero` on inner pages or `PageHero` on home.
- A calculator branch folder under `src/ui`.
- An `index.ts` barrel.
- A new component that is "universal" before three call sites.
- Silencing ESLint, or lowering a test's `expect(` count.
- Caching HTML as if pages were static. The nonce design forbids that.
- Logging inquiry bodies or the webhook URL.
- Shipping a JPEG/PNG product photo into `public/media/`.

### How to keep this blueprint current

Regenerate or edit this file when an ADR changes layer rules, when a new
top-level slug or API segment ships, or when the host or CSP model changes.
Until then, prefer `ARCHITECTURE.md` plus the ADR for day-to-day edits so the
two documents do not drift on purpose. Generated **2026-11-20** from the tree,
ADRs 0001–0006, and the loaders, routes, and hooks cited above.
