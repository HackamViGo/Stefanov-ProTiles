# MASTER PROJECT AUDIT BACKLOG

<!-- ==========================================================================
ИНСТРУКЦИИ ЗА PARENT AGENTS (ПРОЧЕТИ ПРЕДИ ДА ПИШЕШ В ТОЗИ ФАЙЛ):

1. РОЛЯ НА ТОЗИ ФАЙЛ: Това е централният одитен дневник на проекта. В него се събират всички открити проблеми, незавършени функционалности, конфликти и технически задачи от всички оси (Axes).
2. ПРАВИЛО ЗА ДОБАВЯНЕ (APPEND-ONLY): НИКОГА не изтривай, не редактирай и не пренареждай текста над или под маркера за запис. Винаги добавяй новите записи НАЙ-ОТДОЛУ на файла.
3. ЕДИНСТВЕН ЗАПИС НА ОС: Първо събери и дедупликирай констатациите от всички твои субагенти в паметта си. Направи само ЕДИН финален запис в този файл с всички открити проблеми за твоята ос.
4. АТОМАРНОСТ: Всеки отделен проблем, бъг или конфликт трябва да бъде самостоятелен запис по шаблона по-долу. Не сливай различни проблеми в един блок.
5. БЕЗ ИЗЛИШЕН ТЕКСТ: Не добавяй уводи, обобщения или заключения. Пиши само структурираните записи. Ако по твоята ос няма открити проблеми, добави само един ред:
   `<!-- AXIS [ИМЕ_НА_ОСТА]: OK - No issues found -->`

ШАБЛОН ЗА ПОПЪЛВАНЕ (Използвай точно тази структура и позволените стойности):

---

### [AXIS-XX-NNN] Кратко и ясно заглавие на проблема

- **Axis:** <Име на проверената ос>
- **Type:** <BUG | INCOMPLETE | CONFLICT | TECH_DEBT>
- **Severity:** <CRITICAL | HIGH | MEDIUM | LOW>
- **Complexity:** <S | M | L>
- **Location:** `<път/до/файл:ред или име на модул/таблица>`
- **Problem:** <Конкретно фактическо описание на проблема в 1-3 изречения.>
- **Required Action:** <Точно действие, което трябва да се извърши за отстраняване.>
- **Dependencies:** <None или връзка към друга ос/модул>
- **Blocked reason:** <Задължително, ако записът НЕ е поправен в същия run: защо (обхват, owner, външна система, политика). Ако е отстранено — пропусни полето.>

---

ПРИМЕР ЗА ПОПЪЛНЕН ЗАПИС (НЕ ИЗТРИВАЙ, СЛУЖИ ЗА ОБРАЗЕЦ):

---

### [AXIS-04-001] Разминаване в типовете данни за потребителски статус между API и БД

- **Axis:** Axis 04 - Database & API Sync
- **Type:** CONFLICT
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/api/users/schema.ts:42` vs `db/migrations/003_users.sql:18`
- **Problem:** API схемата очаква полето `status` като string (`"active" | "suspended"`), докато в базата данни колоната е дефинирана като integer (`0 | 1`). Това води до грешка при обновяване на профил.
- **Required Action:** Да се уеднакви типът в API слоя към integer или да се създаде миграция за промяна на колоната в БД към ENUM/VARCHAR.
- **Dependencies:** Блокира Axis 07 (Frontend User Profile)

---

========================================================================== -->

<--- ЗАПИСВАЙТЕ ВСИЧКИ НОВИ ЗАПИСИ САМО СЛЕД ТОЗИ МАРКЕР (НАЙ-ОТДОЛУ ВЪВ ФАЙЛА) --->

---

### [HYGIENE-001] Legacy service JPG assets after AVIF migration

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `public/media/service-*.jpg`
- **Problem:** `content/services/services.json` вече сочи към `/media/services/*.avif`; старите tracked JPG остават в repo без референции.
- **Required Action:** Потвърди, че JPG не се ползват другаде; изтрий в отделен commit с explicit owner approval (AGENTS.md).
- **Dependencies:** None
- **Blocked reason:** Правило „не изтривай public/ без изрична заявка“; owner избра backlog вместо delete.

---

---

### [HYGIENE-002] Outbound HTTP към INQUIRY_WEBHOOK_URL

- **Axis:** Repository hygiene, configuration and environment
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** M
- **Location:** `src/logic/contacts/processInquiry.ts`
- **Problem:** При зададен webhook URL заявката връща `accepted` без POST към доставчика.
- **Required Action:** Имплементирай server-side POST (или смени интеграцията) и e2e smoke за доставка.
- **Dependencies:** Hosting env, webhook provider
- **Blocked reason:** Owner избра „само документация“ в този run; извън hygiene implementation scope.

---

---

### [HYGIENE-003] Markdown links към gitignored `docs/plan/archive/`

- **Axis:** Repository hygiene, configuration and environment
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `ARCHITECTURE.md`, `TREE.md`, `AGENTS.md`, `src/ui/components/templates/README.md`, ADR-0001
- **Problem:** На fresh clone линковете към `docs/plan/archive/*.md` са счупени (папката е gitignored).
- **Required Action:** Sweep: замени линкове с backtick пъти + „local snapshot“, или публикувай резюме в tracked `docs/plan/`.
- **Dependencies:** Owner избор за doc_archive sweep (в очакване на отговор)
- **Blocked reason:** Неясно owner предпочитание след обяснение; частично оправено в `docs/README.md` само.

---

<!-- HYGIENE-003: resolved 2026-11-12 — full tracked .md sweep; no remaining `](...plan/archive/` links -->

---

<!-- LINT-001 resolved 2026-11-12 — writing_rules in tsdoc-tags.yaml + check-tsdoc exits 1 on match -->

---

### [LINT-002] Frontmatter схеми не се зареждат от validate-frontmatter

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `scripts/validate-frontmatter.ts`, `docs/schemas/*.schema.yaml`
- **Problem:** Схемите твърдят, че се консумират от скрипта, но валидацията е inline; ADR `related` двупосочност е в `check-tsdoc`, не в frontmatter gate.
- **Required Action:** Зареди kind-specific schema или стесни документацията; опционално един gate за two-way `related`.
- **Dependencies:** None

---

### [LINT-003] check-bypass-annotations не обхожда tests/

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `scripts/check-bypass-annotations.ts`
- **Problem:** Bypass коментари в `tests/**` не се сканират; риск от неразрешени `eslint-disable` в тестове.
- **Required Action:** Разшири `SCAN_ROOTS` или документирай изрично изключението.
- **Dependencies:** None

---

### [LINT-004] По-силен drift guard за ESLint size caps

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `tests/gates/calculatorStackLimits.test.ts`, `eslint.config.mjs`
- **Problem:** Тестът проверява подмножество от cap низове; function caps, projects caps и ред на overrides не са заключени.
- **Required Action:** Разшири gate test или snapshot на всички size tuples спрямо `eslint-size-limits.md`.
- **Dependencies:** None

---

### [LINT-005] Липса на remote CI (GitHub Actions)

- **Axis:** Linting and formatting
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** репо root (няма `.github/workflows`)
- **Problem:** Качеството разчита на локален Husky; PR без hook може да мине без `check:light`.
- **Required Action:** Добави workflow, който пуска `pnpm run check` (или `check:light`) на push/PR.
- **Dependencies:** GitHub repo settings

---

### [LINT-006] Исторически calculator plan с остарели caps

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/plan/calculator-shared-stack-optimization-plan.md`
- **Problem:** Документът цитира 105-line caps и стари пътища; източник на истина е `eslint-size-limits.md` + ADR-0001.
- **Required Action:** Маркирай секциите като superseded или архивирай.
- **Dependencies:** None

---

### [LINT-007] .editorconfig не е споменат в contributor docs

- **Axis:** Linting and formatting
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/standards/contributing.md`, `docs/runbooks/setup.md`
- **Problem:** Нови contributors виждат Prettier/ESLint, но не и EditorConfig (LF/indent).
- **Required Action:** Един ред в setup + optional EditorConfig plugin.
- **Dependencies:** None

<!-- LINT-008 resolved 2026-11-12: estimateFlowCollect split → estimateFlowCollectStep.ts (owner ESC-01 A) -->

---

### [TS-001] Gate конфигурации в `.mjs` без type-checked ESLint

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `eslint.config.mjs`, `postcss.config.mjs`, `stylelint.config.mjs`, `.dependency-cruiser.cjs`, `scripts/cursor-hooks/*.mjs`
- **Problem:** Product `.ts` е под `strictTypeChecked`; част от gate файловете са untyped `.mjs` и не минават през същите TS правила.
- **Required Action:** Мигрирай критичните gate конфиги към `.ts` (в `tsconfig` include) или документирай изричен exception списък в `docs/standards/typescript.md`.
- **Dependencies:** None

---

### [TS-002] Остарял troubleshooting текст за `.next` типове

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `docs/runbooks/troubleshooting.md`
- **Problem:** Твърди, че след `rm -rf .next` липсват route types до dev/build; при `check:light` Next plugin регенерира `.next/dev/types` по време на `tsc`.
- **Required Action:** Актуализирай runbook спрямо текущия ред в `check:light` и `scripts/README.md`.
- **Dependencies:** None

---

### [TS-003] Marketing catalog типове не са в `contracts/`

- **Axis:** TypeScript strictness and type safety
- **Type:** CONFLICT
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/shared/parseCatalogItem.ts`, `src/logic/home/parseHomeData.ts`, `src/logic/services/parseServicesData.ts`
- **Problem:** View-model shapes за home/services marketing cards живеят само в Logic; ADR-0003 очаква споделени contract типове за UI+Logic.
- **Required Action:** Премести или mirror-ни типовете в `src/contracts/`; парсърите да връщат contract тип.
- **Dependencies:** ADR-0003 layout checks

---

### [TS-004] Дублирани non-empty string helpers в parsers

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/site/assertContentStrings.ts`, `parseSiteMeta.ts`, `parseChromeUi.ts`, `parseFlowAssert.ts`
- **Problem:** Еднаква семантика на три+ места; риск от разминаващи съобщения и пропусната унификация на JSON boundary.
- **Required Action:** Един shared helper модул (напр. `logic/shared/contentAssert.ts`) и re-export от site/flow parsers.
- **Dependencies:** None

---

### [TS-005] `parseSiteMeta` оставя излишни ключове в runtime обекта

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/site/parseSiteMeta.ts`
- **Problem:** Задължителните `documentTitles` ключове се проверяват, но return разчита на cast; extra keys в JSON остават в runtime обекта.
- **Required Action:** Сглоби нов обект само с `DOCUMENT_TITLE_KEYS` или `assertOnlyKeys` (като projects manifest).
- **Dependencies:** `loadSiteMeta`, root layout SEO

---

### [TS-006] `readContentJson` не enforce-ва път под `content/`

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/shared/readContentJson.ts`
- **Problem:** `relativePath` се join-ва без assert за `content/` или забрана на `..`; callers днес са коректни, API-то не пази Data колоната.
- **Required Action:** Normalize path и throw ако не е под `content/` (или typed path union).
- **Dependencies:** Всички loaders

---

### [TS-007] Inquiry server validation — слаби полета

- **Axis:** TypeScript strictness and type safety
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/logic/contacts/processInquiry.ts`, `parseInquiryJson`
- **Problem:** `serviceCategory` може да е празен; `email`/`phone` — само non-empty без формат; директен POST заобикаля UI select.
- **Required Action:** Добави правила (allowlist за category, базов email/phone формат) + тестове в `tests/logic/inquiry/`.
- **Dependencies:** `content/contacts/contacts.json` serviceCategories

---

### [TS-008] Calculator append — тих skip без индикация

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/processInquiry.ts` (`enrichPayloadWithCalculatorRecompute`)
- **Problem:** Невалиден branch, parse или recompute → return без лог; клиентът получава `accepted` без calculator редове в съобщението.
- **Required Action:** Owner политика: запази тих skip (decided B) или добави server flag/метрика; документирай в runbook.
- **Dependencies:** TS-009 (invalid answers parse вече е наличен)

---

### [TS-009] Тънко тестово покритие на inquiry API door

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `tests/logic/inquiry/`, `src/app/api/inquiry/route.ts`, `useInquiryForm.ts`
- **Problem:** Липсват тестове за `parseInquiryJson`, honeypot, malformed JSON, calculator skip paths, hook 503/400.
- **Required Action:** Разшири logic + по избор UI/route тестове според `tests/manifest.lock.json` процеса.
- **Dependencies:** None

---

### [TS-010] Next TS71007 не покрива contract-based client props

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `scripts/check-next-typescript.ts`, `src/ui/components/**` client entries
- **Problem:** TS71007 важи за inline type literals в `"use client"` файлове; доминиращият pattern (props от `contracts/*` alias) е извън обхвата на plugin-а.
- **Required Action:** Contract lint или gate за JSON-serializable view models; или CI винаги пуска пълен `check` (виж TS-026).
- **Dependencies:** TS-011, TS-012

---

### [TS-011] Няма проверка на server→client call sites

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `src/app/**/page.tsx`, `src/ui/components/templates/**`
- **Problem:** Next plugin не валидира JSX props от server template към client organism; регресия (напр. функция в VM) може да мине `check:next-typescript`.
- **Required Action:** Custom ESLint rule, script, или contract test за props на известни client entry точки.
- **Dependencies:** TS-010

---

### [TS-012] Няма gate за дълбока RSC сериализируемост

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** L
- **Location:** `src/contracts/**`, templates → client boundaries
- **Problem:** Конвенция „само JSON-подобни типове“ без автоматична проверка за bigint, class instances, `undefined` в масиви.
- **Required Action:** Type-level test/lint за contract экспорти, използвани на client boundaries.
- **Dependencies:** TS-010

---

### [TS-013] Server `recomputeEstimate` без UI нормализация на answers

- **Axis:** TypeScript strictness and type safety
- **Type:** BUG
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/contracts/calculator/estimateFlow.ts`, `src/ui/hooks/calculator/flow/answers/**`
- **Problem:** Wizard-ът чисти скрити стъпки и prompt-и; server/inquiry path вика `estimateFlow` без същата нормализация — crafted JSON може да размине total с честен UI.
- **Required Action:** Споделена `normalizeAnswersForEstimate(flow, answers)` в contracts преди collect.
- **Dependencies:** `parseFlowAnswers` (shipped)

---

### [TS-014] `applyStepCaps` без `isStepVisible`

- **Axis:** TypeScript strictness and type safety
- **Type:** BUG
- **Severity:** MEDIUM
- **Complexity:** M
- **Location:** `src/contracts/calculator/estimateFlowNavigation.ts`
- **Problem:** `resolveLastStepIndex` прилага escapes/routes без проверка за видимост на стъпка; инжектиран escape от неактивен клон може да свие lastStepIndex.
- **Required Action:** Филтрирай caps само за видими стъпки (`isStepVisible`).
- **Dependencies:** Calculator flow content

---

### [TS-015] Неизчерпателен switch за `CatalogLaborPriceKind` в badge helper

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/contracts/calculator/estimateFlowMaterialize.ts` (`badgeForKind`)
- **Problem:** `priced` / `from_price` попадат в `default`; нов kind може тихо да загуби badge.
- **Required Action:** Explicit arms или `assertNever` / `never` arm.
- **Dependencies:** `list-of-prices.json` laborPriceKind enum

---

### [TS-016] `OptionDefinition` не е discriminated union

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** M
- **Location:** `src/contracts/calculator/flow.ts`, consumers в UI/hooks
- **Problem:** Един плосък тип с опционални полета; правилата по `kind` се enforce-ват само в parseFlow при load, не при consumer код.
- **Required Action:** Refactor към discriminated union по `option.kind` (постепенно).
- **Dependencies:** Calculator UI breadth

---

### [TS-017] Tamper на client total — само текст, не отхвърляне

- **Axis:** TypeScript strictness and type safety
- **Type:** INCOMPLETE
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** `src/logic/calculator/recomputeEstimate.ts`, `processInquiry.ts`
- **Problem:** Server преизчислява сумата, но inquiry остава `accepted`; webhook/owner вижда анотация, не HTTP 4xx.
- **Required Action:** Owner решение: запази soft tamper line vs reject inquiry / отделен audit flag.
- **Dependencies:** HYGIENE-002 (когато има реална доставка)

---

### [TS-018] Inquiry copy при 503 vs празни public contact env

- **Axis:** TypeScript strictness and type safety
- **Type:** CONFLICT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `content/contacts/contacts.json` (`notConfiguredMessage`), `readPublicContact.ts`
- **Problem:** Съобщението при липсващ webhook предполага видими телефон/imейл, но празни `NEXT_PUBLIC_*` крият sidebar-а.
- **Required Action:** Условен copy в Data или split съобщения в loader според `readPublicContactInfo()`.
- **Dependencies:** None

---

### [TS-019] Липсват тестове за `readPublicContactInfo`

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/contacts/readPublicContact.ts`, `tests/`
- **Problem:** Trim/empty → `null` за email и phone не е покрито с unit тест (за разлика от inquiry webhook gate).
- **Required Action:** `tests/logic/contacts/readPublicContact.test.ts` + registry approve.
- **Dependencies:** None

---

### [TS-020] `parseFinalCopy` — множество `as string` след assert

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `src/logic/calculator/parseFlow.ts` (`parseFinalCopy`)
- **Problem:** `noPropertyAccessFromIndexSignature` не narrow-ва indexed reads; компенсира се с casts след `assertString`.
- **Required Action:** Локали per key или `readRequiredString(record, key)` helper с assertion function.
- **Dependencies:** TS-004 (optional shared helper)

---

### [TS-021] Тестови harnesses — `as PricingCatalog` вместо loader

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** LOW
- **Complexity:** S
- **Location:** `tests/logic/calculator/bathroomFlowHarness.ts`, `flowContent.test.ts`, `tests/contracts/calculator/flowStepVisibility.test.ts`
- **Problem:** Fixtures дублират production launder; production вече ползва `parsePricingCatalog` / `loadPricingCatalog`.
- **Required Action:** Замени с `loadPricingCatalog()` или споделен parser в harness-ите.
- **Dependencies:** `parsePricingCatalog` (shipped)

---

### [TS-022] Vercel host build без пълен `check` (parity gap)

- **Axis:** TypeScript strictness and type safety
- **Type:** TECH_DEBT
- **Severity:** MEDIUM
- **Complexity:** S
- **Location:** Vercel project settings, `docs/runbooks/deployment.md`
- **Problem:** Host по подразбиране пуска `pnpm run build`, не `pnpm run check`; Next plugin / lint може да се разминат от GitHub Actions ако deploy минава извън CI.
- **Required Action:** Документирай owner политика: trust GitHub `quality-gate.yml` only, или смени Vercel build command на `pnpm run check`, или блокирай deploy без green CI.
- **Dependencies:** GitHub Actions secret `TEST_REGISTRY_APPROVE_KEY` on CI

---

### [PLAN-001] Calculator final screen + visible contacts hand-off (owner plan)

- **Axis:** Product / UI (calculator & contacts)
- **Type:** INCOMPLETE
- **Severity:** HIGH
- **Complexity:** L
- **Location:** `/calculator` final screen, `/contacts`, related Logic/Contracts/UI/CSS
- **Problem:** URL hand-off to `/contacts` works but the offer is barely visible (service select only); final calculator layout and contacts proof UI are specified but not built.
- **Required Action:** Implement per owner plan (preflight, phases, tests, verification order in the plan file). Phase 0 (offer line labeling) needs explicit owner approval before changing existing contract tests.
- **Dependencies:** None for hand-off transport; outbound inquiry delivery remains **HYGIENE-002** (out of plan scope §8).
- **Plan reference:** `.USER/plan-offer-final-screen-and-contacts-handoff-2026-11-12.md`

---
