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
