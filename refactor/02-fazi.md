# Фази за изпълнение (агент)

**Златно правило:** една фаза = един commit (commit прави потребителят). След всяка фаза: `npm run check` + потребителят проверява 7-те страници.

## Фаза 0. Безопасност и одит

Потребителят пуска одитния промпт от `za-men/03-promptove-za-cursor.md` (раздел 1). Ти **само четеш** и отговаряш — без промени по кода.

Преди работа по следващите фази потребителят трябва да има:

1. Чист `git status` (или baseline commit).
2. Клонка `refactor/atomic-structure`.
3. Записан резултат от `npm run build` и `npx tsc --noEmit`.
4. Смоук: `/`, `/services`, `/projects`, `/price-list`, `/about-us`, `/privacy-policy`, `/contacts`.

## Фаза 1. Инструменти и правила

Инсталирай охраната в режим `warn` (нищо не блокира; списъкът с нарушения = чеклист).

1. Създай `.dependency-cruiser.cjs` точно както в `03-dependency-cruiser.md`.
2. Добави ESLint блока от `04-eslint-pravila.md` към съществуващия конфиг (не го презаписвай).
3. Създай `.cursor/rules/architecture.mdc` със съдържанието от `05-architecture-rules.md`.
4. Добави скриптовете `typecheck`, `lint`, `arch`, `check` от `04-eslint-pravila.md`.
5. Инсталирай само `dependency-cruiser`.

## Фаза 2. Само местене, без промяна на поведение

1. `theme/themeChoice.ts` → `hooks/useThemeChoice.ts`; `theme/useMobileHeaderNav.ts` → `hooks/`. В `theme/` остават само CSS.
2. Подпапки в `organisms/` (`layout/`, `home/`, `services/`, `shared/`…) и преместване на файловете — виж `01-plan-struktura.md`.
3. `loadSiteChrome.ts` → `src/site/chrome/`.
4. Обнови всички импорти. Пусни `npm run check`.

## Фаза 3. Оправяне на нивата (по 1 компонент на commit)

1. `SectionHeading` atoms → molecules.
2. `NavLink` → atoms (нов prop `active`, `SiteHeader` изчислява).
3. `NotePanel` → `atoms/Panel`.
4. `InquiryForm` → `organisms/contacts/`; състоянието и `fetch` → `hooks/useInquiryForm.ts`.
5. `PriceCatalogSection` → `organisms/pricing/`; форматирането на цени се мести в loader.

След всеки компонент: `npm run check`.

## Фаза 4. Изтриване на „PageBody“ слоя

1. `ServicesPageBody` → шаблонът ползва `ServicesGrid` (с prop `variant`, ако трябва).
2. `AboutPageBody` + `PrivacyPolicyPageBody` → `ProseSection`.
3. `ContactsPageBody` → шаблонът директно слага `ContactDetails` + `InquiryForm`.
4. `PriceListPageBody` + `PriceListCta` + `FinalCta` → `CtaBanner`; шаблонът сглобява секциите.
5. `ProjectsPageBody` → `EmptyState` + шаблон.

След това всеки шаблон трябва да се чете като меню.

## Фаза 5. Чистене на Data и Logic

1. `footer.json` (излиза от home hero данните).
2. Преименуване: `pricelist.json` → `list-of-prices.json`, `price-list-page.json` → `pricing-page.json`; `pages.json` → `page-hero.json`; `home.json` → `home-hero.json`.
3. `parseNavigation` отделно от `parseHomeData`.
4. Id-тата на секциите стават prop от view model-а.
5. Калкулатор: стъб страница (`CalculatorPageTemplate` + `loadCalculatorPage`, „Скоро“), освен ако потребителят каже друго.
6. `app/design/page.tsx`: изтрий, или остави само за development.
7. _(по желание)_ `src/contracts/` за общи типове, ако `ui-types-from-logic` още предупреждава.

## Фаза 6. Заключване

1. В `.dependency-cruiser.cjs` и ESLint блока: `SEV = "warn"` → `SEV = "error"`.
2. `npm run check` трябва да минава изцяло. Ако пада — покажи нарушенията, не отслабвай правилата.
3. _(по желание)_ pre-commit hook (husky + lint-staged).
4. Преименуване: `HomeTemplate` → `HomePageTemplate`.

## Извън обхват (не пипай, освен ако поискат)

`src/contracts/` като цяло, zod валидация на JSON, групиране на `content/` в подпапки, тестове, Storybook, преименуване на `Hero`/`PageHero`.
