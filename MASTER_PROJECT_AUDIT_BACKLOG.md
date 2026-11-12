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
