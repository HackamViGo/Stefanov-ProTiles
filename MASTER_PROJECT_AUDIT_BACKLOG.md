# MASTER PROJECT AUDIT BACKLOG

<!-- ==========================================================================
ИНСТРУКЦИИ ЗА PARENT AGENTS (ПРОЧЕТИ ПРЕДИ ДА ПИШЕШ В ТОЗИ ФАЙЛ):

1. РОЛЯ НА ТОЗИ ФАЙЛ: Това е централният одитен дневник на проекта. В него се
събират всички открити проблеми, незавършени функционалности, конфликти и
технически задачи от всички оси (Axes).
2. ПРАВИЛО ЗА ДОБАВЯНЕ (APPEND-ONLY): НИКОГА не изтривай, не редактирай и не
пренареждай текста над или под маркера за запис. Винаги добавяй новите записи
НАЙ-ОТДОЛУ на файла.
3. ЕДИНСТВЕН ЗАПИС НА ОС: Първо събери и дедупликирай констатациите от всички
твои субагенти в паметта си. Направи само ЕДИН финален запис в този файл с
всички открити проблеми за твоята ос.
4. АТОМАРНОСТ: Всеки отделен проблем, бъг или конфликт трябва да бъде
самостоятелен запис по шаблона по-долу. Не сливай различни проблеми в един блок.
5. БЕЗ ИЗЛИШЕН ТЕКСТ: Не добавяй уводи, обобщения или заключения. Пиши само
структурираните записи. Ако по твоята ос няма открити проблеми, добави само
един ред:
   `<!-- AXIS [ИМЕ_НА_ОСТА]: OK - No issues found -->`

ШАБЛОН ЗА ПОПЪЛВАНЕ (Използвай точно тази структура и позволените стойности):

---

## [AXIS-XX-NNN] Кратко и ясно заглавие на проблема

- **Axis:** <Име на проверената ос>
- **Type:** <BUG | INCOMPLETE | CONFLICT | TECH_DEBT>
- **Severity:** <CRITICAL | HIGH | MEDIUM | LOW>
- **Complexity:** <S | M | L>
- **Location:** `<път/до/файл:ред или име на модул/таблица>`
- **Problem:** <Конкретно фактическо описание на проблема в 1-3 изречения.>
- **Required Action:** <Точно действие, което трябва да се извърши за
  отстраняване.>
- **Dependencies:** <None или връзка към друга ос/модул>
- **Blocked reason:** <Задължително, ако записът НЕ е поправен в същия run: защо
  (обхват, owner, външна система, политика). Ако е отстранено — пропусни
  полето.>

---

ПРИМЕР ЗА ПОПЪЛНЕН ЗАПИС (НЕ ИЗТРИВАЙ, СЛУЖИ ЗА ОБРАЗЕЦ):

---

### [AXIS-04-001] Разминаване в типовете данни за потребителски статус между API и БД

- **Axis:** Axis 04 - Database & API Sync
- **Type:** CONFLICT
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/api/users/schema.ts:42` vs `db/migrations/003_users.sql:18`
- **Problem:** API схемата очаква полето `status` като string
  (`"active" | "suspended"`), докато в базата данни колоната е дефинирана като
  integer (`0 | 1`). Това води до грешка при обновяване на профил.
- **Required Action:** Да се уеднакви типът в API слоя към integer или да се
  създаде миграция за промяна на колоната в БД към ENUM/VARCHAR.
- **Dependencies:** Блокира Axis 07 (Frontend User Profile)

---

========================================================================== -->

<--- ЗАПИСВАЙТЕ ВСИЧКИ НОВИ ЗАПИСИ САМО СЛЕД ТОЗИ МАРКЕР (НАЙ-ОТДОЛУ ВЪВ ФАЙЛА)
--->

---

### [HYGIENE-001] Legacy service JPG assets after AVIF migration

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `public/media/service-*.jpg`
- **Problem:** `content/services/services.json` вече сочи към
  `/media/services/*.avif`; старите tracked JPG остават в repo без референции.
- **Required Action:** Потвърди, че JPG не се ползват другаде; изтрий в отделен
  commit с explicit owner approval (AGENTS.md).
- **Dependencies:** None
- **Blocked reason:** Правило „не изтривай public/ без изрична заявка“; owner
  избра backlog вместо delete.

---

---

### [HYGIENE-002] Outbound HTTP към INQUIRY_WEBHOOK_URL

- **Axis:** Repository hygiene, configuration and environment
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/logic/contacts/processInquiry.ts`
- **Problem:** При зададен webhook URL заявката връща `accepted` без POST към
  доставчика.
- **Required Action:** Имплементирай server-side POST (или смени интеграцията) и
  e2e smoke за доставка.
- **Dependencies:** Hosting env, webhook provider
- **Blocked reason:** Owner избра „само документация“ в този run; извън hygiene
  implementation scope.

---

---

### [HYGIENE-003] Markdown links към gitignored `docs/plan/archive/`

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `ARCHITECTURE.md`, `TREE.md`, `AGENTS.md`,
  `src/ui/components/templates/README.md`, ADR-0001
- **Problem:** На fresh clone линковете към `docs/plan/archive/*.md` са счупени
  (папката е gitignored).
- **Required Action:** Sweep: замени линкове с backtick пъти + „local snapshot“,
  или публикувай резюме в tracked `docs/plan/`.
- **Dependencies:** Owner избор за doc_archive sweep (в очакване на отговор)
- **Blocked reason:** Неясно owner предпочитание след обяснение; частично
  оправено в `docs/README.md` само.

---

<!-- HYGIENE-003: resolved 2026-11-12 — full tracked .md sweep; no remaining
`](...plan/archive/` links -->

---

<!-- LINT-001 resolved 2026-11-12 — writing_rules in tsdoc-tags.yaml +
check-tsdoc exits 1 on match -->

---

### [LINT-002] Frontmatter схеми не се зареждат от validate-frontmatter

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `scripts/validate-frontmatter.ts`, `docs/schemas/*.schema.yaml`
- **Problem:** Схемите твърдят, че се консумират от скрипта, но валидацията е
  inline; ADR `related` двупосочност е в `check-tsdoc`, не в frontmatter gate.
- **Required Action:** Зареди kind-specific schema или стесни документацията;
  опционално един gate за two-way `related`.
- **Dependencies:** None

---

### [LINT-003] check-bypass-annotations не обхожда tests/

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/check-bypass-annotations.ts`
- **Problem:** Bypass коментари в `tests/**` не се сканират; риск от неразрешени
  `eslint-disable` в тестове.
- **Required Action:** Разшири `SCAN_ROOTS` или документирай изрично
  изключението.
- **Dependencies:** None

---

### [LINT-004] По-силен drift guard за ESLint size caps

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `tests/gates/calculatorStackLimits.test.ts`, `eslint.config.mjs`
- **Problem:** Тестът проверява подмножество от cap низове; function caps,
  projects caps и ред на overrides не са заключени.
- **Required Action:** Разшири gate test или snapshot на всички size tuples
  спрямо `eslint-size-limits.md`.
- **Dependencies:** None

---

### [LINT-005] Липса на remote CI (GitHub Actions)

- **Axis:** Linting and formatting
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** репо root (няма `.github/workflows`)
- **Problem:** Качеството разчита на локален Husky; PR без hook може да мине без
  `check:light`.
- **Required Action:** Добави workflow, който пуска `pnpm run check` (или
  `check:light`) на push/PR.
- **Dependencies:** GitHub repo settings

---

### [LINT-006] Исторически calculator plan с остарели caps

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/plan/calculator-shared-stack-optimization-plan.md`
- **Problem:** Документът цитира 105-line caps и стари пътища; източник на
  истина е `eslint-size-limits.md` + ADR-0001.
- **Required Action:** Маркирай секциите като superseded или архивирай.
- **Dependencies:** None

---

### [LINT-007] .editorconfig не е споменат в contributor docs

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/standards/contributing.md`, `docs/runbooks/setup.md`
- **Problem:** Нови contributors виждат Prettier/ESLint, но не и EditorConfig
  (LF/indent).
- **Required Action:** Един ред в setup + optional EditorConfig plugin.
- **Dependencies:** None

<!-- LINT-008 resolved 2026-11-12: estimateFlowCollect split →
estimateFlowCollectStep.ts (owner ESC-01 A) -->

---

### [TS-001] Gate конфигурации в `.mjs` без type-checked ESLint

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `eslint.config.mjs`, `postcss.config.mjs`,
  `stylelint.config.mjs`, `.dependency-cruiser.cjs`,
  `scripts/cursor-hooks/*.mjs`
- **Problem:** Product `.ts` е под `strictTypeChecked`; част от gate файловете
  са untyped `.mjs` и не минават през същите TS правила.
- **Required Action:** Мигрирай критичните gate конфиги към `.ts` (в `tsconfig`
  include) или документирай изричен exception списък в
  `docs/standards/typescript.md`.
- **Dependencies:** None

---

### [TS-002] Остарял troubleshooting текст за `.next` типове

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/runbooks/troubleshooting.md`
- **Problem:** Твърди, че след `rm -rf .next` липсват route types до dev/build;
  при `check:light` Next plugin регенерира `.next/dev/types` по време на `tsc`.
- **Required Action:** Актуализирай runbook спрямо текущия ред в `check:light` и
  `scripts/README.md`.
- **Dependencies:** None

---

### [TS-003] Marketing catalog типове не са в `contracts/`

- **Axis:** TypeScript strictness and type safety
- **Type:** CONFLICT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/shared/parseCatalogItem.ts`,
  `src/logic/home/parseHomeData.ts`, `src/logic/services/parseServicesData.ts`
- **Problem:** View-model shapes за home/services marketing cards живеят само в
  Logic; ADR-0003 очаква споделени contract типове за UI+Logic.
- **Required Action:** Премести или mirror-ни типовете в `src/contracts/`;
  парсърите да връщат contract тип.
- **Dependencies:** ADR-0003 layout checks

---

### [TS-004] Дублирани non-empty string helpers в parsers

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/site/assertContentStrings.ts`, `parseSiteMeta.ts`,
  `parseChromeUi.ts`, `parseFlowAssert.ts`
- **Problem:** Еднаква семантика на три+ места; риск от разминаващи съобщения и
  пропусната унификация на JSON boundary.
- **Required Action:** Един shared helper модул (напр.
  `logic/shared/contentAssert.ts`) и re-export от site/flow parsers.
- **Dependencies:** None

---

### [TS-005] `parseSiteMeta` оставя излишни ключове в runtime обекта

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/site/parseSiteMeta.ts`
- **Problem:** Задължителните `documentTitles` ключове се проверяват, но return
  разчита на cast; extra keys в JSON остават в runtime обекта.
- **Required Action:** Сглоби нов обект само с `DOCUMENT_TITLE_KEYS` или
  `assertOnlyKeys` (като projects manifest).
- **Dependencies:** `loadSiteMeta`, root layout SEO

---

### [TS-006] `readContentJson` не enforce-ва път под `content/`

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/shared/readContentJson.ts`
- **Problem:** `relativePath` се join-ва без assert за `content/` или забрана на
  `..`; callers днес са коректни, API-то не пази Data колоната.
- **Required Action:** Normalize path и throw ако не е под `content/` (или typed
  path union).
- **Dependencies:** Всички loaders

---

### [TS-007] Inquiry server validation — слаби полета

- **Axis:** TypeScript strictness and type safety
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/contacts/processInquiry.ts`, `parseInquiryJson`
- **Problem:** `serviceCategory` може да е празен; `email`/`phone` — само
  non-empty без формат; директен POST заобикаля UI select.
- **Required Action:** Добави правила (allowlist за category, базов email/phone
  формат) + тестове в `tests/logic/inquiry/`.
- **Dependencies:** `content/contacts/contacts.json` serviceCategories

---

### [TS-008] Calculator append — тих skip без индикация

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/processInquiry.ts`
  (`enrichPayloadWithCalculatorRecompute`)
- **Problem:** Невалиден branch, parse или recompute → return без лог; клиентът
  получава `accepted` без calculator редове в съобщението.
- **Required Action:** Owner политика: запази тих skip (decided B) или добави
  server flag/метрика; документирай в runbook.
- **Dependencies:** TS-009 (invalid answers parse вече е наличен)

---

### [TS-009] Тънко тестово покритие на inquiry API door

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `tests/logic/inquiry/`, `src/app/api/inquiry/route.ts`,
  `useInquiryForm.ts`
- **Problem:** Липсват тестове за `parseInquiryJson`, honeypot, malformed JSON,
  calculator skip paths, hook 503/400.
- **Required Action:** Разшири logic + по избор UI/route тестове според
  `tests/manifest.lock.json` процеса.
- **Dependencies:** None

---

### [TS-010] Next TS71007 не покрива contract-based client props

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `scripts/check-next-typescript.ts`, `src/ui/components/**`
  client entries
- **Problem:** TS71007 важи за inline type literals в `"use client"` файлове;
  доминиращият pattern (props от `contracts/*` alias) е извън обхвата на
  plugin-а.
- **Required Action:** Contract lint или gate за JSON-serializable view models;
  или CI винаги пуска пълен `check` (виж TS-026).
- **Dependencies:** TS-011, TS-012

---

### [TS-011] Няма проверка на server→client call sites

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `src/app/**/page.tsx`, `src/ui/components/templates/**`
- **Problem:** Next plugin не валидира JSX props от server template към client
  organism; регресия (напр. функция в VM) може да мине `check:next-typescript`.
- **Required Action:** Custom ESLint rule, script, или contract test за props на
  известни client entry точки.
- **Dependencies:** TS-010

---

### [TS-012] Няма gate за дълбока RSC сериализируемост

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `src/contracts/**`, templates → client boundaries
- **Problem:** Конвенция „само JSON-подобни типове“ без автоматична проверка за
  bigint, class instances, `undefined` в масиви.
- **Required Action:** Type-level test/lint за contract экспорти, използвани на
  client boundaries.
- **Dependencies:** TS-010

---

### [TS-013] Server `recomputeEstimate` без UI нормализация на answers

- **Axis:** TypeScript strictness and type safety
- **Type:** BUG
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/contracts/calculator/estimateFlow.ts`,
  `src/ui/hooks/calculator/flow/answers/**`
- **Problem:** Wizard-ът чисти скрити стъпки и prompt-и; server/inquiry path
  вика `estimateFlow` без същата нормализация — crafted JSON може да размине
  total с честен UI.
- **Required Action:** Споделена `normalizeAnswersForEstimate(flow, answers)` в
  contracts преди collect.
- **Dependencies:** `parseFlowAnswers` (shipped)

---

### [TS-014] `applyStepCaps` без `isStepVisible`

- **Axis:** TypeScript strictness and type safety
- **Type:** BUG
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/contracts/calculator/estimateFlowNavigation.ts`
- **Problem:** `resolveLastStepIndex` прилага escapes/routes без проверка за
  видимост на стъпка; инжектиран escape от неактивен клон може да свие
  lastStepIndex.
- **Required Action:** Филтрирай caps само за видими стъпки (`isStepVisible`).
- **Dependencies:** Calculator flow content

---

### [TS-015] Неизчерпателен switch за `CatalogLaborPriceKind` в badge helper

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/contracts/calculator/estimateFlowMaterialize.ts`
  (`badgeForKind`)
- **Problem:** `priced` / `from_price` попадат в `default`; нов kind може тихо
  да загуби badge.
- **Required Action:** Explicit arms или `assertNever` / `never` arm.
- **Dependencies:** `list-of-prices.json` laborPriceKind enum

---

### [TS-016] `OptionDefinition` не е discriminated union

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/contracts/calculator/flow.ts`, consumers в UI/hooks
- **Problem:** Един плосък тип с опционални полета; правилата по `kind` се
  enforce-ват само в parseFlow при load, не при consumer код.
- **Required Action:** Refactor към discriminated union по `option.kind`
  (постепенно).
- **Dependencies:** Calculator UI breadth

---

### [TS-017] Tamper на client total — само текст, не отхвърляне

- **Axis:** TypeScript strictness and type safety
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `src/logic/calculator/recomputeEstimate.ts`, `processInquiry.ts`
- **Problem:** Server преизчислява сумата, но inquiry остава `accepted`;
  webhook/owner вижда анотация, не HTTP 4xx.
- **Required Action:** Owner решение: запази soft tamper line vs reject inquiry
  / отделен audit flag.
- **Dependencies:** HYGIENE-002 (когато има реална доставка)

---

### [TS-018] Inquiry copy при 503 vs празни public contact env

- **Axis:** TypeScript strictness and type safety
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/contacts/contacts.json` (`notConfiguredMessage`),
  `readPublicContact.ts`
- **Problem:** Съобщението при липсващ webhook предполага видими телефон/imейл,
  но празни `NEXT_PUBLIC_*` крият sidebar-а.
- **Required Action:** Условен copy в Data или split съобщения в loader според
  `readPublicContactInfo()`.
- **Dependencies:** None

---

### [TS-019] Липсват тестове за `readPublicContactInfo`

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/readPublicContact.ts`, `tests/`
- **Problem:** Trim/empty → `null` за email и phone не е покрито с unit тест (за
  разлика от inquiry webhook gate).
- **Required Action:** `tests/logic/contacts/readPublicContact.test.ts` +
  registry approve.
- **Dependencies:** None

---

### [TS-020] `parseFinalCopy` — множество `as string` след assert

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/calculator/parseFlow.ts` (`parseFinalCopy`)
- **Problem:** `noPropertyAccessFromIndexSignature` не narrow-ва indexed reads;
  компенсира се с casts след `assertString`.
- **Required Action:** Локали per key или `readRequiredString(record, key)`
  helper с assertion function.
- **Dependencies:** TS-004 (optional shared helper)

---

### [TS-021] Тестови harnesses — `as PricingCatalog` вместо loader

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `tests/logic/calculator/bathroomFlowHarness.ts`,
  `flowContent.test.ts`, `tests/contracts/calculator/flowStepVisibility.test.ts`
- **Problem:** Fixtures дублират production launder; production вече ползва
  `parsePricingCatalog` / `loadPricingCatalog`.
- **Required Action:** Замени с `loadPricingCatalog()` или споделен parser в
  harness-ите.
- **Dependencies:** `parsePricingCatalog` (shipped)

---

### [TS-022] Vercel host build без пълен `check` (parity gap)

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** Vercel project settings, `docs/runbooks/deployment.md`
- **Problem:** Host по подразбиране пуска `pnpm run build`, не `pnpm run check`;
  Next plugin / lint може да се разминат от GitHub Actions ако deploy минава
  извън CI.
- **Required Action:** Документирай owner политика: trust GitHub
  `quality-gate.yml` only, или смени Vercel build command на `pnpm run check`,
  или блокирай deploy без green CI.
- **Dependencies:** GitHub Actions secret `TEST_REGISTRY_APPROVE_KEY` on CI

---

### [PLAN-001] Calculator final screen + visible contacts hand-off (owner plan)

- **Axis:** Product / UI (calculator & contacts)
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `/calculator` final screen, `/contacts`, related
  Logic/Contracts/UI/CSS
- **Problem:** URL hand-off to `/contacts` works but the offer is barely visible
  (service select only); final calculator layout and contacts proof UI are
  specified but not built.
- **Required Action:** Implement per owner plan (preflight, phases, tests,
  verification order in the plan file). Phase 0 (offer line labeling) needs
  explicit owner approval before changing existing contract tests.
- **Dependencies:** None for hand-off transport; outbound inquiry delivery
  remains **HYGIENE-002** (out of plan scope §8).
- **Plan reference:**
  `.USER/plan-offer-final-screen-and-contacts-handoff-2026-11-12.md`

---

---

### [ARCH-001] `tests/` и `scripts/` извън dependency-cruiser графа

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `.dependency-cruiser.cjs`, `package.json` (`cruise`)
- **Problem:** Layer правилата важаха само за `src/`; тестове и tooling можеха да
  импортират logic и да четат `content/` без същия graph gate като продукцията.
- **Required Action:** Done (guardrail revision 3, 2026-11-16) — expand
  `includeOnly` to `src/` + `tests/` + `scripts/` + root `*.config.ts`; cruise
  CLI inputs match; allow `tests/**` to import `readContentJson` for module
  tests; orphan exemptions for `tests/e2e/**` and `scripts/stop-dev.mjs`.
- **Dependencies:** ARCH-002 (tests/contracts → logic)
- **Blocked reason:** (cleared — owner chose expand, not exemption-only)

---

---

### [ARCH-002] `tests/contracts/**` импортира `src/logic/**`

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `tests/contracts/calculator/flowStepVisibility.test.ts` и сродни
- **Problem:** Production правилото „contracts не импортират logic“ не се
  прилага в тестовия дърв; fixtures викат parsers от logic директно.
- **Required Action:** Премести contract тестове към `tests/logic`, или изгради
  fixtures без logic import, или ESLint block само за `tests/contracts`.
- **Dependencies:** ARCH-001
- **Blocked reason:** Изисква owner избор между (A) strict test graph и (B)
  документирана exemption.

---

---

### [ARCH-003] ESLint без molecule cross-folder правила (depcruise ги има)

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `eslint.config.mjs` vs `.dependency-cruiser.cjs`
  (`molecules-no-cross-folder`, `calculator-molecules-no-molecule-tsx`)
- **Problem:** Локален `eslint` може да мине, докато нарушение ще хване само
  `pnpm run cruise`.
- **Required Action:** Дублирай ограниченията в ESLint или изрично опиши в
  ARCHITECTURE, че molecule границите са depcruise-only.
- **Dependencies:** None

---

---

### [ARCH-004] Строг „page seam“ срещу multi-loader pages

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/app/projects/[slug]/page.tsx`,
  `.cursor/rules/architecture.mdc` („loader + template only“)
- **Problem:** Страниците за projects валидират slug с няколко logic entry точки
  в `page.tsx`, докато agent правилата описват един loader + template.
- **Required Action:** Или свий slug helpers в loaders; или разшири
  документацията: page е server seam, допуска множество `@/logic` импорти и
  `generateStaticParams`.
- **Dependencies:** None

---

---

### [ARCH-005] Пълен публичен route registry липсва в docs и config

- **Axis:** Architecture, project rules and boundaries
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `project.config.json` (`ui.routes`),
  `docs/runbooks/add-marketing-page.md`
- **Problem:** `ui.routes` не покрива всички живи URL (nested `/projects/*`,
  service branches, calculator redirects); има само drift тест за осемте
  top-level пътя.
- **Required Action:** Пълен registry + gate (scan `app/**/page.tsx` +
  `next.config` redirects) или ясна бележка какво `ui.routes` покрива.
- **Dependencies:** None
- **Blocked reason:** Частично оправено с `pathListDrift` top-level тест в
  architecture run 2026-11-12.

---

---

### [ARCH-006] Тройно дублиране на document title keys

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `src/contracts/site/siteMeta.ts`,
  `src/logic/site/parseSiteMeta.ts`,
  `scripts/content-audit/scanContentReferences.ts`
- **Problem:** `SiteDocumentTitleKey` / `DOCUMENT_TITLE_KEYS` / audit ключовете
  се поддържат на три места; няма drift test като за `PAGE_SLUGS`.
- **Required Action:** Един източник (напр. `siteMeta.ts`) + импорт в parse и
  audit, или Vitest drift test.
- **Dependencies:** None

---

---

### [ARCH-007] `smokeSiteLoaders` — ръчен списък на loaders

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/content-audit/smokeSiteLoaders.ts`,
  `tests/logic/content/contentLayout.test.ts`
- **Problem:** Нов slug/loader може да се пропусне в smoke списъка; няма gate
  „един `load*Page` на slug“.
- **Required Action:** Генерирай списъка от `PAGE_SLUGS` + convention, или gate
  срещу `src/logic/<slug>/load*Page.ts`.
- **Dependencies:** ARCH-006 (често се пипат заедно при нов route)

---

---

### [ARCH-008] Дублирани pricing/catalog типове (logic vs calculator contracts)

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `src/logic/shared/pricingTypes.ts`,
  `src/contracts/calculator/estimateFlowTypes.ts`, `buildCalculatorCatalog.ts`
- **Problem:** Паралелни union-и и catalog shapes с различни имена; промяна в
  JSON/enum изисква ръчно синхронизиране на два слоя.
- **Required Action:** Един canonical contract за catalog units; logic
  extends/picks; mapper тестове за parity.
- **Dependencies:** Споделен pricing spine (calculator + price-list + services)
- **Blocked reason:** Owner escalation ESC-ARCH-002 — long-term unify vs mapper
  snapshot.

---

---

### [ARCH-009] Parse vs view-model дубли (gallery, hero, price-list, inquiry)

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `parseProjectsManifest.ts` / `projectsGallery.ts`,
  `parsePagesData.ts` / `pageHero.ts`, `inquiryTypes.ts` /
  `inquiryApiResponse.ts` / `useInquiryForm.ts`
- **Problem:** Идентични или почти идентични типове и error shapes на
  logic/contract/UI границите; identity mappers на ръка.
- **Required Action:** `Pick`/`Omit`, споделен contract type, или един
  `InquiryApiErrorBody` за API + hook.
- **Dependencies:** ARCH-008 (pricing overlap)

---

---

### [ARCH-010] Presentation JSX в calculator hooks (`calculatorWorkspacePanels`)

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:**
  `src/ui/hooks/calculator/workspace/calculatorWorkspacePanels.tsx`,
  `CalculatorWorkspace.tsx`
- **Problem:** Голям JSX блок и nudge UI policy живеят в hooks, не в organism;
  разширява import surface hooks → molecules.
- **Required Action:** Премести панелите (+ `resolveGroupNudgeUi`) под
  `src/ui/components/organisms/calculator/`.
- **Dependencies:** PLAN-001 (ако пипаше final screen UI)
- **Blocked reason:** Owner escalation ESC-ARCH-004 — defer до calculator UX
  work.

---

---

### [ARCH-011] Calculator без двупосочен URL sync за wizard

- **Axis:** Architecture, project rules and boundaries
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/app/calculator/page.tsx`, `src/ui/hooks/calculator/`
- **Problem:** Само вход `?category=` и handoff към `/contacts`; стъпки/отговори
  не се отразяват в URL след навигация в wizard.
- **Required Action:** Продуктова политика + client sync (query или omit) ако се
  искат споделими линкове mid-flow.
- **Dependencies:** None
- **Blocked reason:** Product decision, не architecture block.

---

---

### [ARCH-012] Projects gallery math/motion constants в hooks, не в contracts/CSS

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/ui/hooks/projects/projectsGalleryStateMath.ts`,
  `projectsGalleryMotion.ts`
- **Problem:** Pure math и motion tokens са в hooks; калкулаторът държи аналог в
  `contracts/` — несиметричен модел.
- **Required Action:** Премести math в `src/contracts/projects/` или
  документирай изрично projects exception.
- **Dependencies:** None

---

---

### [ARCH-013] Projects gallery — SSR slug + client `history.pushState`

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/ui/hooks/projects/useProjectGalleryRoute.ts`,
  `docs/runbooks/projects-gallery-media.md`
- **Problem:** Dual-URL модел (Next `[slug]` + SPA `pushState`) не е описан в
  runbook; лесно се обърква с App Router soft navigation.
- **Required Action:** Параграф в runbook: кога се ползва `/projects` vs
  `/projects/<slug>`, поведение на back/refresh.
- **Dependencies:** None

---

---

### [ARCH-014] Неизползвани depcruise изключения за server actions

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.dependency-cruiser.cjs` (`EstimateActions.ts`, `actions.ts`,
  `APP_LOGIC_GATE`)
- **Problem:** Няма `"use server"` файлове в repo; carve-out е резервиран без
  ADR/runbook обосновка.
- **Required Action:** Един абзац в ADR-0003 или премахни pathNot докато pattern
  не се ползва.
- **Dependencies:** None

---

---

### [ARCH-015] Implicit `"use client"` — molecules/hooks без директива

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `OfferPanel.tsx`, `QuantityCard.tsx`,
  `src/ui/hooks/calculator/**` (hooks с DOM без pragma)
- **Problem:** Работи само защото родителят е client island; нов RSC import би
  счупил границата.
- **Required Action:** Добави `"use client"` на leaf модули с hooks/DOM или
  документирай единствените entry islands.
- **Dependencies:** None

---

---

### [ARCH-016] `layout.tsx` → `ThemeBootInlineScript` (app импорт към hooks)

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/app/layout.tsx`,
  `src/ui/hooks/site/ThemeBootInlineScript.tsx`
- **Problem:** Root layout е единственият app файл, който внася hook (нарочно за
  FOUC); не е описано в ARCHITECTURE като позволено изключение.
- **Required Action:** Кратка бележка в ARCHITECTURE/runbook за theme boot
  exception.
- **Dependencies:** None

---

---

### [ARCH-017] `depcruise` `no-orphans` изключва `src/contracts/`

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.dependency-cruiser.cjs` rule `no-orphans`
  (`pathNot: ^src/contracts/`)
- **Problem:** Мъртви contract модули не се хващат от depcruise orphans;
  разчитане на други gates.
- **Required Action:** Стесни изключение, или приеми риска и опиши в
  architecture standard.
- **Dependencies:** None

---

---

### [ARCH-018] `architecture.mdc` без „Canonical: ADR-0003“ header

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.cursor/rules/architecture.mdc` (local / gitignored)
- **Problem:** Always-on mirror на ADR без указание кой файл е law; риск от
  drift при промяна само в mdc.
- **Required Action:** Един ред горе: canonical =
  `docs/decisions/ADR-0003-src-layer-architecture.md`.
- **Dependencies:** None
- **Blocked reason:** `.cursor/` не е tracked; owner копира локално.

---

---

### [ARCH-019] ESLint `fsPaths` съобщение не споменава gallery reader

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `eslint.config.mjs` (`fsPaths` message vs allowlist)
- **Problem:** Whitelist включва `listProjectGalleryImages.ts`, но error text
  казва само `readContentJson`.
- **Required Action:** Обнови съобщението да изброява двата logic IO модула.
- **Dependencies:** None

---

---

### [ARCH-020] Placement gate покрива само ADR migration tombstones

- **Axis:** Architecture, project rules and boundaries
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** L
- **Location:** `scripts/check-placement-rules.ts`
- **Problem:** `site` / `shared` / `<slug>` placement за organisms/hooks не се
  scan-ва автоматично — само фиксирани legacy пътища.
- **Required Action:** Разшири gate или фиксирай в ADR, че placement е
  convention + review.
- **Dependencies:** None

---

---

### [ARCH-021] Липсва runbook за nested marketing routes (не нов top-level slug)

- **Axis:** Architecture, project rules and boundaries
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `docs/runbooks/add-marketing-page.md` vs `app/services/[slug]/`,
  `app/projects/[slug]/`
- **Problem:** Runbook описва ninth top-level page, не checklist за dynamic
  subpages под services/projects.
- **Required Action:** Отделен runbook или раздел: templates, logic, static
  params, content ownership.
- **Dependencies:** ARCH-005

---

---

### [ARCH-022] `page-hero.json` ключ `calculator` без parse в loader

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/site/page-hero.json`,
  `src/logic/shared/parsePagesData.ts`, `tests/audit/contentReferences.test.ts`
- **Problem:** Audit изисква ключа; калкулаторът ползва hero от
  `calculator-page.json` — latent drift.
- **Required Action:** Премахни ключа, или document skip, или parse за
  consistency.
- **Dependencies:** None

---

---

### [ARCH-023] `pageIdForSourceFile` — `unknown` пропуска cross-page read check

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/check-content-layout.ts` (`pageIdForSourceFile`)
- **Problem:** Нов loader pattern извън таблицата получава owner `unknown` и
  whitelist enforcement се пропуска.
- **Required Action:** Разшири mapping при нов loader shape или fail closed на
  `unknown`.
- **Dependencies:** ARCH-007

---

---

### [ARCH-024] Inquiry payload types в logic, не в contracts

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/inquiryTypes.ts`, ADR-0003 HTTP API table
- **Problem:** ADR казва types на owning slug в contracts; `InquiryPayload` е
  logic-internal.
- **Required Action:** Уточни ADR (internal OK) или премести публични API shapes
  в `contracts/contacts/`.
- **Dependencies:** ARCH-009

---

---

### [ARCH-025] `templates/README.md` противоречи на ADR за `templates/shared/`

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/ui/components/templates/README.md`, ADR-0003
- **Problem:** README казва shared UI не е в templates; ADR допуска
  `templates/shared/`.
- **Required Action:** Изравни README с ADR или с реалната практика (service
  detail template при owning slug).
- **Dependencies:** None

---

---

### [ARCH-026] DESIGN-SYSTEM споменава `/design`; gate го забранява

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `DESIGN-SYSTEM.md`, `scripts/check-app-routes.ts`
- **Problem:** Документация за dev preview route; checker forbid
  `app/design/page.tsx` — няма такъв route.
- **Required Action:** Махни `/design` от DESIGN-SYSTEM или document
  „intentionally blocked“.
- **Dependencies:** None

---

---

### [ARCH-027] ADR-0002 `contentPaths` vs `data` в `project.config.json`

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/decisions/ADR-0002-content-layer-folder-layout.md`,
  `project.config.json`
- **Problem:** ADR именува registry `contentPaths`; живият ключ е `data`.
- **Required Action:** Синхронизирай terminology в ADR или schema doc.
- **Dependencies:** None

---

---

### [ARCH-028] `.dependency-cruiser.cjs` header сочи TREE.md като SSoT

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.dependency-cruiser.cjs` file header comment
- **Problem:** Коментарът не отразява ARCHITECTURE/project.config alignment.
- **Required Action:** Header → ADR-0003 + project.config paths.
- **Dependencies:** None

---

---

### [ARCH-029] Organism→organism import ban само в depcruise

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.dependency-cruiser.cjs` (`organisms-no-organism`),
  `ARCHITECTURE.md`
- **Problem:** Правилото е enforce-нато, но не е изрично в architecture docs
  (templates compose organisms).
- **Required Action:** Един ред в ARCHITECTURE/mdc.
- **Dependencies:** None

---

---

### [ARCH-030] `formatStepNumber` в `readContentJson.ts`

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/shared/readContentJson.ts`, consumers
  `mapCatalogItems.ts`, `assembleHomePageViewModel.ts`
- **Problem:** IO модулът експортва presentation helper, не само JSON read.
- **Required Action:** Премести в neutral `logic/shared/` модул.
- **Dependencies:** None

---

---

### [ARCH-031] ARCHITECTURE vs ADR формулировка за validation в API route

- **Axis:** Architecture, project rules and boundaries
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `ARCHITECTURE.md`,
  `docs/decisions/ADR-0003-src-layer-architecture.md`,
  `src/app/api/inquiry/route.ts`
- **Problem:** ARCHITECTURE казва „no validation rules in route“; ADR казва thin
  handler „validates“; реално parse + delegate в logic.
- **Required Action:** Една формула: parse/delegate only; business rules in
  logic.
- **Dependencies:** None

---

---

### [ARCH-032] `stairs` vs `staircase` в contract/domain literals

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/contracts/calculator/flow.ts`,
  `src/contracts/services/serviceDetailPage.ts`
- **Problem:** Свързани домейни ползват различни slug/token литерали; риск от
  объркване при нови contracts.
- **Required Action:** Freeze naming в contracts doc или align literals.
- **Dependencies:** None

---

---

### [ARCH-033] Hook modules re-export contract types

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `useInquiryForm.ts`, `useCalculatorFlow.ts`, `useThemeChoice.ts`
- **Problem:** `export type { X } from @/contracts` създава алтернативен import
  path за UI спрямо директен contracts import.
- **Required Action:** ESLint/policy: templates import types само от
  `@/contracts/**`, или приеми convention.
- **Dependencies:** None

---

---

### [ARCH-034] Споделен pricing spine — промяна на тарифа пипа много слоеве

- **Axis:** Architecture, project rules and boundaries
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `content/site/list-of-prices.json`, `src/logic/shared/*`,
  calculator + price-list loaders
- **Problem:** Един JSON + shared logic храни няколко route; типична промяна на
  цена = ≥3 слоя, не само Data.
- **Required Action:** Runbook „change price catalog“ checklist; опционално
  ARCH-FRAG monitoring без merge на estimate modules (ADR-0001).
- **Dependencies:** ARCH-008

---

---

### [DEAD-001] PurgeCSS greedy safelist крие неизползван presentation CSS

- **Axis:** Dead code and duplication
- **Type:** TECH_DEBT
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `scripts/css-audit/check-unused.mjs` (`safelist.greedy`)
- **Problem:** Префикси `calculator-`, `button-`, `site-nav-`, `theme-menu-` се
  третират винаги като използвани; реално мъртви правила под тях не падат на
  `lint:css-unused`.
- **Required Action:** Политика owner (ESC-DEAD-002): extractors от TS unions,
  по-тесен safelist, или приемане на риска + документация.
- **Dependencies:** None
- **Blocked reason:** Owner не е избрал вариант A/B/C за safelist.

---

### [DEAD-002] Не-referenced продуктови медии в `public/media/`

- **Axis:** Dead code and duplication
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** `public/media/about-us/tiler-at-work.png`,
  `public/media/service-*.jpg` (×5), `public/media/stylbishte.jpeg`
- **Problem:** Седем файла нямат референция в content/logic/UI; част са legacy
  JPEG след AVIF.
- **Required Action:** След owner проверка на ADR-0004 vs `next/image`: wire,
  archive off-repo, или delete (owner-only).
- **Dependencies:** HYGIENE-001, ADR-0004
- **Blocked reason:** ADR-0004 не се променя, докато owner не верифицира
  форматната политика.

---

### [DEAD-003] Hero copy за `/projects` в Data, но не на страницата

- **Axis:** Dead code and duplication
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/site/page-hero.json` → `projects.{eyebrow,title,lead}`;
  `src/logic/projects/loadProjectsPage.ts`
- **Problem:** Copy се зарежда от Data; UI използва само `emptyMessage` (hero
  „not rendered“).
- **Required Action:** Премахни неизползвания hero блок от JSON или рендирай
  PageHero на `/projects`.
- **Dependencies:** None

---

### [DEAD-004] Липса на gate за непрочетени ключове в content JSON

- **Axis:** Dead code and duplication
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/**/parse*.ts`,
  `scripts/content-audit/run-localize.ts`
- **Problem:** Повечето parsers тихо игнорират допълнителни root ключове;
  `audit:localize` не хваща мъртви полета (напр. вече оправените service
  `path`).
- **Required Action:** Allowlist/strict keys по файл (като
  `parseProjectsManifest`) или scan script за parser↔JSON parity.
- **Dependencies:** None

---

### [DEAD-005] `vatStatus` / `effectiveFrom` — резерв без loader/UI

- **Axis:** Dead code and duplication
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/site/list-of-prices.json`;
  `src/logic/shared/parsePricingCatalog.ts`
- **Problem:** Метаданни за ДДС и валидност на тарифата са в Data, но не се
  консумират.
- **Required Action:** При price-list/calculator етап: parse + показване (или
  footer). Дотогава документирай в content guide като reserved.
- **Dependencies:** Owner product timing
- **Blocked reason:** Умишлено отложено от owner (2026-11-12).

---

### [DEAD-006] Междуслоева калкулаторна и parser дупликация (под jscpd gate)

- **Axis:** Dead code and duplication
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/logic/calculator/*`, `src/ui/hooks/calculator/*`,
  `src/logic/shared/pricingTypes.ts`, 15× `assertRecord` в parsers
- **Problem:** Дублиран estimate pipeline logic↔client; `CatalogUnit` в logic vs
  contracts; ~15 копия на `assertRecord` (jscpd min 8 lines ги пропуска).
- **Required Action:** По избор: споделен helper, unify `CatalogUnit`, тесен
  hook type extract — без разхлабване на ESLint size ADR.
- **Dependencies:** ADR-0001

---

### [DEAD-007] Документация и axis reports — archive drift, deprecated plans

- **Axis:** Dead code and duplication
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `MASTER_PROJECT_AUDIT_BACKLOG.md` (HYGIENE-003), `docs/**`
  frontmatter `related:` → `docs/plan/archive/`,
  `docs/plan/calculator-shared-stack-*.md`, `docs/README.md` ADR индекс
- **Problem:** Gitignored archive refs объркват fresh clone; остарели планове с
  `src/site/**`; knip `ignoreIssues` споменавания в други axis reports.
- **Required Action:** Reconcile HYGIENE-003; почисти `related:`; stub/index
  deprecated plans; синхронизирай gate reports.
- **Dependencies:** HYGIENE-003

---

### [DEAD-008] Tooling contract и npm script шум

- **Axis:** Dead code and duplication
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `tests/gates/toolingConfigContract.test.ts`, `package.json`
  (`arch`, `typecheck`, `test:tsdoc`)
- **Problem:** jscpd ignore parity с ESLint е непълна; дублиращи/неизползвани
  script alias-и; `test:tsdoc` извън `test:coverage` bucket.
- **Required Action:** Разшири contract или документирай; премахни/слеей
  aliases; включи `tests/check-tsdoc` в coverage run ако е желано.
- **Dependencies:** None

---

---

### [SEC-001] Anti-abuse за `POST /api/inquiry` (rate limit + Turnstile)

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/app/api/inquiry/route.ts`, Vercel Firewall / product
  backlog C6
- **Problem:** Публичен endpoint приема PII без лимит на честота и без CAPTCHA;
  един скрипт може да спами webhook или да натовари сървъра.
- **Required Action:** Cloudflare Turnstile (verify server-side) + IP rate limit
  (Vercel Firewall или edge rule) преди `processInquirySubmission`.
- **Dependencies:** Owner: Turnstile ключове; Vercel план/настройки
- **Blocked reason:** Owner/hosting; оставено умишлено след security axis
  2026-11-13 (honeypot + валидация са достатъчни за dev).

---

### [SEC-002] Privacy policy не отговаря на реалната форма

- **Axis:** Security and privacy
- **Type:** CONFLICT
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `content/privacy-policy/privacy-policy.json`,
  `content/contacts/contacts.json`
- **Problem:** Текстът споменава прикачени файлове и placeholder GDPR, докато
  формата събира полета онлайн без upload.
- **Required Action:** Owner/правен текст: махни „прикачени файлове“, добави
  срок, права, контакт на администратор, основание за обработка.
- **Dependencies:** Legal axis / owner copy
- **Blocked reason:** Бизнес и правно решение; не е код.

---

### [SEC-003] Consent без линк към политиката

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `content/contacts/contacts.json` (`form.consentLabel`),
  `InquiryFormFields.tsx`
- **Problem:** Checkbox текстът не води към `/privacy-policy`.
- **Required Action:** Добави линк в copy или UI компонент (без да чупиш atomic
  rules).
- **Dependencies:** SEC-002
- **Blocked reason:** Owner copy; security axis не променя правен текст без
  заявка.

---

### [SEC-004] TS-018 — 503 съобщение при липсващи публични канали

- **Axis:** Security and privacy
- **Type:** BUG
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/contacts/contacts.json` (`notConfiguredMessage`)
- **Problem:** Текстът казва „пишете на посочения имейл“, но при празни
  `NEXT_PUBLIC_*` каналите липсват в UI.
- **Required Action:** Условен copy в JSON или два варианта съобщение според
  `readPublicContactInfo`.
- **Dependencies:** Owner copy
- **Blocked reason:** Owner copy; записано по заявка 2026-11-13.

---

### [SEC-005] E2E smoke очаква `tel:` без CI env

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `tests/e2e/core-smoke.spec.ts`,
  `.github/workflows/quality-gate.yml`
- **Problem:** Smoke може да фейлва при build без `NEXT_PUBLIC_CONTACT_PHONE`.
- **Required Action:** Тестов телефон в CI env или assert „tel: OR form-only
  layout“.
- **Dependencies:** None
- **Blocked reason:** Owner CI secrets; оставено по заявка 2026-11-13.

---

### [SEC-006] HSTS и security headers на production домейн

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** Vercel Domains, `next.config.ts` headers (CSP вече в repo)
- **Problem:** HSTS идва от платформата; трябва потвърждение след custom domain;
  CSP трябва smoke с `curl -I` след deploy.
- **Required Action:** Owner: провери headers на живия сайт; документирай в
  `deployment.md` един ред.
- **Dependencies:** Deploy / custom domain
- **Blocked reason:** Hosting dashboard; не е код.

---

### [SEC-007] TS-013 — server recompute без UI нормализация на answers

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/calculator/recomputeEstimate.ts`,
  `parseFlowAnswers.ts`
- **Problem:** Директен POST може да подаде crafted answers и да смени
  доверената сума извън честен wizard.
- **Required Action:** Споделена normalize преди estimate (UI + inquiry path).
- **Dependencies:** PLAN-001 (същият engine за `loadContactsHandoff`); прави
  след Phase 5.3 за по-лесен QA.
- **Blocked reason:** Owner: оставено след handoff plan; не блокира PLAN-001
  transport (G4).

---

### [SEC-008] Tamper policy — soft accept vs hard reject

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `src/logic/contacts/processInquiry.ts`, TS-017
- **Problem:** Подменена клиентска сума се анотира в `message`, не отхвърля
  inquiry.
- **Required Action:** Owner избор: запази soft (маркетинг) или 400 при tamper +
  UI съобщение.
- **Dependencies:** SEC-017 (доставката вече е в код)
- **Blocked reason:** Продуктово решение; оставено soft по заявка 2026-11-13.

---

### [SEC-009] Sanitize редове от `calculatorClientTotal` в owner message

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `loadInquiryCalculatorAppend.ts`, `formatInquiryCalculatorLine`
- **Problem:** Client total може да съдържа нови редове в текста до
  owner/webhook.
- **Required Action:** Strip `\n`, max length; по желание structured полета в
  webhook JSON (вече има отделни keys).
- **Dependencies:** None
- **Blocked reason:** Ниска експлоатируемост; backlog по заявка 2026-11-13.

---

### [SEC-010] `parseFlowAnswers` — лимити против DoS

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/contracts/calculator/parseFlowAnswers.ts`
- **Problem:** Няма cap на keys/arrays/strings; голям JSON + spam POST натоварва
  CPU (особено без SEC-001).
- **Required Action:** Caps + reject; unit тестове.
- **Dependencies:** SEC-001 (по-малък приоритет ако има rate limit)
- **Blocked reason:** Owner: оставено; частично покрито от inquiry field caps.

---

### [SEC-011] `loadPricingCatalog` на всеки calculator inquiry

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/calculator/recomputeEstimate.ts`
- **Problem:** Всеки успешен POST с calculator полета чете/parse-ва catalog
  (I/O + CPU).
- **Required Action:** In-process cache; свързано с SEC-001.
- **Dependencies:** PLAN-001 `loadBranchEstimateContext` refactor (същият load
  path)
- **Blocked reason:** Добре да се направи след или заедно с plan §5.3 DRY
  refactor.

---

### [SEC-012] `assertSafeSiteHref` — не всички parsers

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/logic/home/parseHomeData.ts`, `parseServiceDetailData.ts`,
  footer loaders
- **Problem:** Catalog + navigation вече пазени; home/services/detail
  href/photoSrc още без allowlist.
- **Required Action:** Един helper за всички marketing `href`/`photoSrc` полета.
- **Dependencies:** Content trust model (owner-only JSON)
- **Blocked reason:** Ниски реален риск при commit-only content; backlog.

---

### [SEC-013] Валидация на `NEXT_PUBLIC_*` формат

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/readPublicContact.ts`
- **Problem:** Грешен env може да даде счупен `tel:`/`mailto:`.
- **Required Action:** Лек формат check → `null` + optional dev warning.
- **Dependencies:** None
- **Blocked reason:** Optional; backlog.

---

### [SEC-014] Handoff без URL (sessionStorage) — privacy

- **Axis:** Security and privacy
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `calculatorInquiryNavigation.ts`, `calculatorHandoff.ts`
- **Problem:** Голям JSON в query оставя следи в history/Referer; sessionStorage
  би намалило leak.
- **Required Action:** НЕ имплементирай преди owner отмени G4.
- **Dependencies:** **CONFLICT** с
  `.USER/plan-offer-final-screen-and-contacts-handoff-2026-11-12.md` G4 („No new
  transport“ — keep URL hand-off).
- **Blocked reason:** Owner plan изрично забранява sessionStorage;
  Referrer-Policy вече добавен в `next.config.ts`.

---

### [SEC-015] Dependabot / Renovate за prod deps

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** GitHub repo settings, `SECURITY.md`
- **Problem:** Няма автоматичен dependency PR; dev advisories
  (vitest/playwright) са CI-only.
- **Required Action:** Включи Dependabot за `package.json` / lockfile.
- **Dependencies:** Repository hygiene axis
- **Blocked reason:** Owner repo settings.

---

### [SEC-016] Owner: конфигурирай `INQUIRY_WEBHOOK_URL` в production

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** S
- **Location:** Vercel Environment Variables, Make/Zapier/n8n webhook
- **Problem:** Кодът POST-ва JSON на https URL; без зададен env формата връща
  503 `not_configured`.
- **Required Action:** Owner: създай webhook (Make „Custom webhook“ → watch
  URL), copy в Vercel `INQUIRY_WEBHOOK_URL`, map полета `name`, `phone`,
  `email`, `serviceCategory`, `location`, `message`, optional calculator keys;
  тествай едно изпращане.
- **Dependencies:** None
- **Blocked reason:** Външна услуга + owner credentials; не е код.

---

### [SEC-017] HYGIENE-002 — изпълнено в security axis 2026-11-13

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** INFO
- **Complexity:** S
- **Location:** `src/logic/contacts/deliverInquiryWebhook.ts`,
  `processInquiry.ts`
- **Problem:** Старият backlog запис HYGIENE-002 описваше липса на POST; в
  working tree вече има `deliverInquiryToWebhook` (https, timeout, 502/504).
- **Required Action:** Третирай HYGIENE-002 като **resolved in tree** след owner
  commit; остава SEC-016 (production env). PLAN-001 §8 QA „503 until delivery“ —
  обнови manual QA след deploy с webhook.
- **Dependencies:** PLAN-001 (`[PLAN-001]` dependency на HYGIENE-002 вече не
  блокира UI handoff)
- **Blocked reason:** Append-only: HYGIENE-002 редът горе не се редактира; този
  запис е статус.

---

### [SEC-018] Снимки само през чат (без upload)

- **Axis:** Security and privacy
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/calculator/calculator-page.json` (`photosSendLabelBg`),
  channels hooks
- **Problem:** Сайтът няма file upload; снимките са през
  WhatsApp/Viber/Messenger — privacy policy и SEC-002 трябва да съвпадат с това.
- **Required Action:** Запази без upload на сайта; при SEC-002 махни „прикачени
  файлове“ от политиката; plan §4.3 вече слага „Прикачи снимки“ като text CTA
  към чат.
- **Dependencies:** PLAN-001 Phase 4.3, SEC-002
- **Blocked reason:** Owner copy + UI plan; няма security hole от липсващ
  upload.

---

---

### [TEST-001] Calculator wizard UI — без RTL/jsdom тестове

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `src/ui/hooks/calculator/**`,
  `src/ui/components/organisms/calculator/**`
- **Problem:** Само pure helpers (`tests/hooks/calculatorFlowMotion.test.ts`);
  wizard, навигация и handoff не се рендерират в Vitest.
- **Required Action:** Споделени reducer тестове или RTL/jsdom + `data-testid`
  на критични стъпки; Phase E в `docs/standards/testing.md` след owner sign-off.
- **Dependencies:** ADR-0001 Phase E
- **Blocked reason:** Owner политика за UI floor thresholds; не е снижаване на
  gate.

---

### [TEST-002] Contacts inquiry form — липсва hydrated E2E

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `tests/e2e/core-smoke.spec.ts`, `ContactsPageTemplate.tsx`,
  `InquiryForm.tsx`
- **Problem:** Production HTML оставя празен client slot до hydration; smoke е
  само hero + title, не submit бутон/форма.
- **Required Action:** E2E с чакане на `form` + smoke на submit label; оправи
  hydration ако chunk/RSC digest празен при `next start`.
- **Dependencies:** None

---

### [TEST-003] `deliverInquiryToWebhook` — failure branches

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/contacts/deliverInquiryWebhook.ts`,
  `tests/logic/inquiry/`
- **Problem:** Няма mock-`fetch` тестове за 5xx, timeout, network error и
  mapping към 502/504/accepted.
- **Required Action:** Vitest + stub global `fetch`; фиксирай контракт в
  `inquiryApiResponse` и route статуси.
- **Dependencies:** SEC-016 (production webhook)

---

### [TEST-004] Phase E — calculator UI в coverage floor

- **Axis:** Testing and coverage
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `coverage-policy.json`, `vitest.config.ts`,
  `docs/standards/testing.md`
- **Problem:** `src/ui/**` изключен от v8 floor; Phase E прагове са draft, не са
  в CI.
- **Required Action:** Owner одобри прагове; добави `test:coverage:calculator` и
  `coverage-policy.json` редове без разхлабване на 75% logic/contracts.
- **Dependencies:** ADR-0001
- **Blocked reason:** Продуктово/owner решение.

---

### [TEST-005] Interior / exterior / staircase regression bar

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `tests/logic/calculator/`,
  `docs/plan/calculator-shared-stack-optimization-checklist.md`
- **Problem:** Bathroom има `bathroomRegression.test.ts`; другите клонове нямат
  еквивалент; `recomputeEstimate` smoke за interior/exterior е тънък.
- **Required Action:** По един regression файл per branch преди content
  sign-off.
- **Dependencies:** Content owner

---

### [TEST-006] `useInquiryForm` hook — без Vitest

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/ui/hooks/contacts/useInquiryForm.ts`
- **Problem:** Няма тест за 503 `not_configured`, `validation_failed`
  fieldErrors и network failure UI copy.
- **Required Action:** jsdom + mock `fetch` или extract pure submit-state
  reducer в contracts.
- **Dependencies:** TEST-002

---

### [TEST-007] Theme / mobile nav / gallery lightbox UI state

- **Axis:** Testing and coverage
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** M
- **Location:** `useThemeChoice`, `useProjectPhotoLightbox`,
  `tests/ui/projectsGalleryStateMath.test.ts`
- **Problem:** Gallery math е покрит; theme toggle и lightbox DOM поведение —
  не.
- **Required Action:** Pure extract за escape/key handling или Playwright
  сценарии в `tests/e2e/`.
- **Dependencies:** None

---

### [TEST-008] Turbopack trace warning на `readContentJson`

- **Axis:** Testing and coverage
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/logic/shared/readContentJson.ts`, `next build` output
- **Problem:** Dynamic `join(process.cwd(), relativePath)` кара Turbopack да
  trace-ва целия проект.
- **Required Action:** Статичен content root prefix или `turbopackIgnore` по ADR
  без да променя Data layout.
- **Dependencies:** ARCH/data loaders

---

### [TEST-009] Testing axis 2026-11-13 — статус на изпълнено

- **Axis:** Testing and coverage
- **Type:** TECH_DEBT
- **Severity:** INFO
- **Complexity:** S
- **Location:**
  `docs/plan/axis-prompts/testing-and-coverage/reports/testing-and-coverage-report-2026-11-13.md`
- **Problem:** Предходни записи (TS-009, DEAD-008 частично, HYGIENE-002)
  описваха липси, които в този commit са адресирани: inquiry route/logic
  тестове, Playwright smoke, `tests/check-tsdoc` в `test:coverage`,
  loader/`parseSiteMeta` smoke, webhook delivery код + частични тестове.
- **Required Action:** След commit третирай отворените остатъци като
  TEST-001–008; SEC-005 hero smoke заменя tel assert (CI env по избор за future
  tel E2E).
- **Dependencies:** None

---

---

### [SEC-019] Owner: security backlog — пренареждане и go-live политика

- **Axis:** Security and privacy
- **Type:** TECH_DEBT
- **Severity:** INFO
- **Complexity:** S
- **Location:** `MASTER_PROJECT_AUDIT_BACKLOG.md` (SEC-001–018)
- **Problem:** Owner 2026-11-13: сайтът още няма реален трафик; сложно/платено
  hardening (Turnstile, firewall tiers, пълен GDPR copy) отива **след**
  индексиране и публичен старт.
- **Required Action:** **Ред на работа:** (1) **SEC-016** webhook в Vercel +
  Make/Zapier — **първо**, преди SEC-001/002/003…; (2) докато няма посетители —
  не имплементирай SEC-001; (3) при go-live — SEC-001, SEC-002 (пълен legal),
  SEC-006 smoke на headers.
- **Dependencies:** SEC-016
- **Blocked reason:** Owner decision; не е код.

---

### [SEC-020] Privacy copy — „прикачени файлове“ остават умишлено

- **Axis:** Security and privacy
- **Type:** CONFLICT
- **Severity:** INFO
- **Complexity:** S
- **Location:** `content/privacy-policy/privacy-policy.json` (срещу SEC-002 /
  SEC-018)
- **Problem:** Няма upload на сайта (снимки през чат); owner иска **едно
  съобщение** за прикачване в политиката като евтина застраховка, дори докато
  функцията липсва.
- **Required Action:** **Не** махай текста сега; при финален legal pass преди
  launch синхронизирай с реалния канал (чат vs форма). Отменя „махни прикачени
  файлове“ от SEC-002 required action за текуща фаза.
- **Dependencies:** SEC-002 (отложен full sync), PLAN-001
- **Blocked reason:** Owner copy; презастраховане по избор до launch.

---

---

<!-- 2026-11-14 (Claude, прегледа на изпълнението на промпти 19 и 20 +
отворените точки от axis reports за оси 03, 09, 10, които нямаха записи в
backlog-а). Записите са append-only. Малък fix, направен в същия run:
docs/runbooks/troubleshooting.md, setup.md, contributing.md, README.md,
scripts/gates/README.md (описание на новите tier-ове; стар текст след промпт
19). -->

---

### [GATE-HOOK-01] Агентският hook suite (tier 0/1 стоп/edit) е само в gitignored `.cursor/hooks/`

- **Axis:** Gate integrity and bypass resistance
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `.cursor/hooks/agent-stop.mjs`, `agent-track-edits.mjs`,
  `agent-edited-files.mjs`, `agent-validation-rules.mjs` vs
  `scripts/cursor-hooks/` (tracked: само ship + safeguard)
- **Problem:** `.cursor/` е gitignored; `install-cursor-hooks.mjs` слага от
  tracked само ship и safeguard guard-овете. На fresh clone липсват tier 0
  (postToolUse) и tier 1 (stop) hooks, въведени от промпт 19 (HOOK-01 в
  gate-orchestration report).
- **Required Action:** Проследи пълния agent hook suite под
  `scripts/cursor-hooks/` и го инсталирай през `hooks:install`, или документирай
  изрично, че е локален.
- **Dependencies:** GATE-AGENT-004/005 (ESC-03 в gate-integrity report)
- **Blocked reason:** Owner решение (ESC-03) + `.cursor/` не е tracked.

---

### [GATE-SHIP-001] `ship-guard` не хваща част от git заобикалянията

- **Axis:** Gate integrity and bypass resistance
- **Type:** BUG
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `scripts/cursor-hooks/ship-guard-lib.mjs`, `ship-git-guard.mjs`,
  `tests/gates/shipGuard.test.ts`
- **Problem:** От четене на regex-ите (не е тествано на живо; handoff
  2026-11-14): не се хващат `git commit -anm`, `git push origin +main`,
  `git -c core.hooksPath=/dev/null commit`, `git config core.hooksPath`,
  `branch -D`, `push --delete`.
- **Required Action:** Първо потвърди на живо всеки случай с тест; после затегни
  regex-ите и добави негативни тестове в `shipGuard.test.ts`.
- **Dependencies:** Protected path (изисква owner действие)
- **Blocked reason:** Извън обхвата на промпт 19; `scripts/cursor-hooks/` е сред
  защитените.

---

### [GATE-SAFEGUARD-001] Незащитени конфигурации и валидатори

- **Axis:** Gate integrity and bypass resistance
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `scripts/cursor-hooks/agent-safeguard-paths.mjs`
  (`SAFEGUARD_PATH_PATTERNS`), `.cursor/hooks/agent-safeguard-paths.mjs`,
  `tests/manifest`
- **Problem:** Незащитени за агентите: `package.json`,
  `scripts/validate-frontmatter.ts`, `docs/schemas/**`, `scripts/css-audit/**`,
  `scripts/content-audit/**`, `tsconfig.json`, `stylelint.config.mjs`,
  `.prettierrc.json`, `scripts/gates/**` (handoff 2026-11-14; от четене, не е
  тествано).
- **Required Action:** Добави пътищата към `SAFEGUARD_PATH_PATTERNS` (в двете
  копия) и към manifest-а; тест, който проверява, че всеки път е защитен.
- **Dependencies:** GATE-SHIP-001 (същият protected set)
- **Blocked reason:** Protected path; owner действие.

---

### [GATE-006] Пълен frontmatter в `check:light`

- **Axis:** Gate integrity and bypass resistance
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/gates/registry.ts`, `package.json` (`check:light`)
- **Problem:** Report 2026-11-12: пълният frontmatter не е в `check:light`
  (owner trade-off). След промпт 19 е в tier 1 (път-базирано) и tier 2; остава
  само в `--profile=light` да не е.
- **Required Action:** Потвърди дали profile=light трябва да го включва; ако не,
  документирай.
- **Dependencies:** LINT-002
- **Blocked reason:** Owner trade-off (цена); ESC-04 от gate-integrity report.

---

### [GATE-ALLOW-001] Подписан bypass allowlist

- **Axis:** Gate integrity and bypass resistance
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `scripts/bypass-allowlist.json`,
  `scripts/check-bypass-annotations.ts`
- **Problem:** Агент може да промени allowlist-а без подписан approve (ESC-02:
  HMAC vs CODEOWNERS vs доверие + orphan/note проверки).
- **Required Action:** Owner избор A/B/C от report-а; имплементирай избрания.
- **Dependencies:** None
- **Blocked reason:** Owner решение.

---

### [GATE-DETECT-003] knip `ignoreIssues` за `src/contracts/calculator/**` и CSS/knip suppressions

- **Axis:** Gate integrity and bypass resistance
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `knip.jsonc`, `scripts/css-audit/check-unused.mjs`
  (GATE-DETECT-003/004, GATE-EVADE-002)
- **Problem:** Документирани suppression политики, не са затегнати; "evasion
  pressure" по report-а.
- **Required Action:** Преглед на всеки ignore entry; премахни или обоснови в
  docs.
- **Dependencies:** DEAD-001, LINT-004
- **Blocked reason:** Защитени конфиги.

---

### [GATE-DOC-001] `.cursor/rules/architecture.mdc` описва стария гейт

- **Axis:** Gate integrity and bypass resistance
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.cursor/rules/architecture.mdc:78` (локален, gitignored)
- **Problem:** Казва `check:light ... then build` и старото поведение на Husky;
  сега pre-commit = `check:commit` (tier 1), pre-push = `check` (tier 2).
- **Required Action:** Обнови реда спрямо `scripts/gates/README.md`.
- **Dependencies:** ARCH-018
- **Blocked reason:** `.cursor/` не е tracked; owner копира локално.

---

### [DEP-FRAME-002] Vercel Node версия спрямо `engines`

- **Axis:** Dependencies and supply chain
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** Vercel project settings, `package.json` (`engines`),
  `docs/runbooks/deployment.md`
- **Problem:** Vercel по подразбиране Node 26, а `engines` е `<25` (report
  2026-11-13).
- **Required Action:** Owner: задай Node 24.x в Vercel; документирай.
- **Dependencies:** None
- **Blocked reason:** Vercel dashboard.

---

### [DEP-VULN-DEV] Dev advisories (tinypool/minimatch/glob) през Vitest 3

- **Axis:** Dependencies and supply chain
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `package.json` (`vitest`, `@vitest/coverage-v8`), VULN-002–003,
  005–009 в dependencies report
- **Problem:** 7 dev/CI-only advisories (2 critical tinypool); нужен Vitest
  4.1.12+ или owner override политика.
- **Required Action:** Мигрирай към Vitest 4 (с pin) или документирай приет
  риск.
- **Dependencies:** TEST-004
- **Blocked reason:** Owner избор; миграция на тестов framework.

---

### [DEP-UPD-006] Optional CI `pnpm audit` job

- **Axis:** Dependencies and supply chain
- **Type:** INCOMPLETE
- **Severity:** LOW
- **Complexity:** S
- **Location:** `.github/workflows/quality-gate.yml`
- **Problem:** CI не проваля PR при dev `pnpm audit`; `pnpm audit --prod` е само
  в `toolingConfigContract.test.ts`. Dependabot (UPD-001/SEC-015) е включен с
  45545ad.
- **Required Action:** Owner решава дали CI да пуска audit; workflow е
  protected.
- **Dependencies:** DEP-VULN-DEV
- **Blocked reason:** Protected path.

---

### [RND-S1-008] Project SSG зависи от AVIF в `public/media`

- **Axis:** React/Next.js rendering and data flow
- **Type:** CONFLICT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/projects/*`, `public/media/**`
- **Problem:** Fresh clone без медийните файлове може да счупи build или да
  пропусне slugs (report 2026-11-13). Препоръка (A): комитни нужните AVIF и
  документирай.
- **Required Action:** Owner избор A/B/C; документирай в runbook.
- **Dependencies:** DEAD-002, HYGIENE-001
- **Blocked reason:** Owner решение.

---

### [RND-S2-001] `SiteHeader` е client island на всички маршрути

- **Axis:** React/Next.js rendering and data flow
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `src/ui/components/organisms/**/SiteHeader*`
- **Problem:** Целият header е client; препоръка (A): RSC shell + client menu
  при следващо пипане на chrome.
- **Required Action:** Раздели на server shell и малък client menu.
- **Dependencies:** TEST-007
- **Blocked reason:** Owner: не е нужно за launch.

---

### [RND-S4-001] Calculator mid-flow URL state и back бутон

- **Axis:** React/Next.js rendering and data flow
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/app/calculator/page.tsx`, `src/ui/hooks/calculator/**`
  (S4-001, S4-002)
- **Problem:** Само `?category=` е в URL; back/refresh не пази стъпката. Същото
  като ARCH-011.
- **Required Action:** Продуктово решение (A пълен URL state, B текущо).
- **Dependencies:** ARCH-011
- **Blocked reason:** Product decision.

---

### [RND-S5-003] Няма per-route bundle budget

- **Axis:** React/Next.js rendering and data flow
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** build output, `scripts/gates/registry.ts`
- **Problem:** Няма gate за размер на JS по маршрут; приемливо сега, да се
  следи.
- **Required Action:** Добави бюджет при растеж или документирай.
- **Dependencies:** None
- **Blocked reason:** Monitor.

---

### [RND-CSP-001] Промпт 20 (CSP nonce) е в ход — проверка след завършване

- **Axis:** React/Next.js rendering and data flow
- **Type:** INCOMPLETE
- **Severity:** CRITICAL
- **Complexity:** M
- **Location:** `src/proxy.ts`, `src/logic/site/buildContentSecurityPolicy.ts`,
  `next.config.ts`, `src/app/layout.tsx`,
  `docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md`,
  `tests/e2e/csp-nonce-routes.spec.ts`,
  `tests/e2e/theme-and-mobile-hydration.spec.ts`
- **Problem:** При проверка (2026-11-14) файловете са uncommitted и отчет
  `reports/csp-nonce-report-*.md` още няма. Старите S3-001 и
  renderingModesContract ("static освен калкулатор") са остарели след промяната.
- **Required Action:** След приключване на промпт 20: потвърди в реален браузър
  нулеви CSP грешки по всички маршрути, бутон за тема, мобилно меню; owner
  изпълнява `test:registry:approve`; провери ARCH/RND документите за
  "static/SSG".
- **Dependencies:** TEST-002, TEST-007
- **Blocked reason:** Промпт 20 още работи.

---

---

<!-- REMEDIATION-01 (repository hygiene) status — 2026-11-14; append-only;
original HYGIENE-00x bodies above unchanged -->

### [HYGIENE-001] status 2026-11-14 — still open

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `public/media/service-*.jpg` (5 tracked); evidence in
  `reports/remediation-01-report-2026-11-14.md`
- **Problem:** Zero runtime references confirmed (`content/`, `src/`, `public/`
  text, `next.config.ts`); files remain tracked.
- **Required Action:** Owner explicit delete approval, then
  `reports/owner-actions/006-hygiene-001-delete-service-jpgs.md`.
- **Dependencies:** None (DEAD-002 owns other orphan media)
- **Blocked reason:** AGENTS.md — do not delete `public/` without explicit owner
  request; no approval in this run.

---

### [HYGIENE-002] status 2026-11-14 — resolved in tree

- **Axis:** Repository hygiene, configuration and environment
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/logic/contacts/deliverInquiryWebhook.ts`,
  `processInquiry.ts`
- **Problem:** Original record described missing POST; parent re-verified HTTPS
  POST + timeout + 502/504 and processInquiry wiring (SEC-017).
- **Required Action:** None for hygiene code. Residuals: SEC-016 (prod env),
  TEST-003 (testing axis).
- **Dependencies:** SEC-016, TEST-003
- **Evidence:** `deliverInquiryWebhook.ts` POST; `pnpm` unit file
  `tests/logic/contacts/deliverInquiryWebhook.test.ts` present. Report:
  `reports/remediation-01-report-2026-11-14.md`.

---

### [HYGIENE-003] status 2026-11-14 — resolved

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** tracked `*.md` markdown links; regression
  `tests/audit/gitignoredMarkdownLinks.test.ts`
- **Problem:** Markdown `](...plan/archive/...)` links were already cleared
  (2026-11-12). Parent: `git ls-files | grep -c plan/archive` = 0; no markdown
  links to `plan/archive`. Fixed remaining `.artefacts/` markdown links in
  `docs/plan/calculator-four-url-greenfield.md`.
- **Required Action:** Owner
  `reports/owner-actions/007-test-registry-approve-gitignored-md-links.md` so
  the new audit test enters the registry. DEAD-007 owns YAML `related:` →
  archive.
- **Dependencies:** DEAD-007 (frontmatter `related:` only); test registry owner
  key
- **Evidence:** `reports/remediation-01-report-2026-11-14.md`; red proof
  `.tmp/hygiene-003-red-proof/`.

---

---

<!-- REMEDIATION-02 (linting and formatting) status — 2026-11-15; append-only;
original LINT-00x bodies above unchanged -->

### [LINT-002] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `scripts/validate-frontmatter.ts`, `scripts/frontmatter/**`,
  `docs/schemas/*.schema.yaml`
- **Problem:** Schemas claimed consumption but validation was inline; two-way
  `related` lived only in `check-tsdoc`.
- **Required Action:** Done in tree — schema-driven validation without `ajv`;
  related in full + tier-0 frontmatter. Residual: apply
  `reports/owner-actions/008-check-frontmatter-staged-repoRoot.md` (protected
  staged helper).
- **Dependencies:** None for core fix; GATE-006 remains owner trade-off for
  `check:light`
- **Evidence:** `pnpm run check:frontmatter` 62 files 0 failures; vitest
  `validateFrontmatter.test.ts` 8 pass; report
  `reports/remediation-02-report-2026-11-15.md`;
  kb:c890b338-c18b-4ba0-aa4d-8bd2641b9e32

---

### [LINT-003] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/check-bypass-annotations.ts`
- **Problem:** Bypass scan omitted `tests/` (historical).
- **Required Action:** None — verify only.
- **Dependencies:** None
- **Evidence:** `SCAN_ROOTS = ["src", "scripts", "tests"]` at line 9; report
  `reports/remediation-02-report-2026-11-15.md`

---

### [LINT-004] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `tests/gates/eslintSizeLimitsContract.test.ts`,
  `eslint.config.mjs` (read-only), `docs/standards/eslint-size-limits.md`
- **Problem:** Prior gate checked a subset of size strings.
- **Required Action:** Done — new contract test locks
  file/function/projects/complexity tuples + override order; mutation-in-copy
  proof.
- **Dependencies:** None
- **Evidence:** vitest 4 pass; parent mutation `200`→`199` fails equality;
  registry approve for new test; report
  `reports/remediation-02-report-2026-11-15.md`

---

### [LINT-005] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `.github/workflows/quality-gate.yml`
- **Problem:** No remote CI historically.
- **Required Action:** None in repo — workflow runs
  `scripts/gates/run.ts --tier=2`. Residual: GitHub branch ruleset (owner).
- **Dependencies:** GitHub repo settings
- **Evidence:** workflow line 43; report
  `reports/remediation-02-report-2026-11-15.md`
- **Blocked reason:** (residual only) Owner must require the workflow status
  check in GitHub; not verifiable from the working tree alone.

---

### [LINT-006] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/plan/calculator-shared-stack-optimization-plan.md`
- **Problem:** Plan cited obsolete caps.
- **Required Action:** None — verify only (`status: deprecated` + superseded by
  ADR-0001).
- **Dependencies:** None
- **Evidence:** frontmatter `status: deprecated`; body line 18 Status Deprecated
  superseded by ADR-0001; report `reports/remediation-02-report-2026-11-15.md`

---

### [LINT-007] status 2026-11-15 — resolved

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/standards/contributing.md`, `docs/runbooks/setup.md`
- **Problem:** EditorConfig not mentioned for contributors.
- **Required Action:** Done — one line in setup + optional extension; one line
  in contributing.
- **Dependencies:** None
- **Evidence:** `rg -i editorconfig` on both files; report
  `reports/remediation-02-report-2026-11-15.md`

---

---

## [DOC-AXIS-2026-11-15] Documentation axis closed in working tree

- **Axis:** Documentation
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:**
  `docs/plan/axis-prompts/documentation/reports/documentation-report-2026-11-15.md`
- **Problem:** Axis audit found draft-status noise, tech-stack pin drift, broken
  relative links, phantom `/design`, archive `related:` entries, and thin
  owner-guide gaps.
- **Required Action:** Done for this axis in working tree. Owner escalations
  E1–E5 answered 2026-11-15: leave clone/hooks as-is; no TSDoc loosen;
  language/skills = no policy change; no `/design`; MASTER backlog left as-is.
  Owner commits when ready.

---
