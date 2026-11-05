# Анализ на текущото състояние

## 1. Кои компоненти са на грешното ниво

| Компонент                                 | Сега     | Защо е проблем                                                                                                 |
| ----------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `SectionHeading`                          | atom     | Три текстови части (надпис + заглавие + lead) = композиция → молекула                                          |
| `NavLink`                                 | molecule | Един линк с активен стил. Това е атом (**провери:** ако ползва `usePathname`, активният стил трябва да е prop) |
| `NotePanel`                               | molecule | Просто оцветена кутия около съдържание = атом. И името е твърде тясно (за отзиви), а се ползва за много        |
| `PriceCatalogSection`                     | molecule | Цяла секция със заглавие и много редове = организъм (**провери:** форматира ли цени вътре)                     |
| `PriceListCta`                            | molecule | Дублира `FinalCta` (заглавие + текст + бутон). Трябва един общ `CtaBanner`                                     |
| `InquiryForm`                             | molecule | Форма със състояние, submit, валидация = организъм. **Най-големият „атом по-сложен от организъм“ случай**      |
| `ServicesPageBody`                        | organism | Не е организъм, а страница: дублира `ServicesGrid`                                                             |
| `ProjectsPageBody`                        | organism | Само empty state → молекула `EmptyState` + шаблонът                                                            |
| `AboutPageBody` + `PrivacyPolicyPageBody` | organism | Две копия на „заглавие + параграфи“ → един `ProseSection`                                                      |
| `PriceListPageBody`                       | organism | Страничен код: шаблонът трябва да сглобява секциите                                                            |
| `ContactsPageBody`                        | organism | Страничен код: шаблонът трябва да сглобява `ContactDetails` + `InquiryForm`                                    |

**Верни са:** `Button`, `Container`, `SkipLink` (atoms); `BrandLockup`, `ServiceCard`, `ContactDetails`, `ThemeMenu` (molecules); `SiteHeader`, `SiteFooter`, `Hero`, `TrustStrip`, `ServicesGrid`, `ProcessSection`, `ProjectGallery`, `Testimonials`, `PageHero` (organisms); всички шаблони и `page.tsx` файловете.

## 2. Къде логика и данни са навлезли в UI

| Къде                                                                 | Какво е сбъркано                                                                       | Как се оправя                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/theme/themeChoice.ts`, `useMobileHeaderNav.ts`                  | Код с логика (localStorage, поведение) стои в папката за стилове                       | Преместват се в `src/hooks/`; `theme/` остава само CSS и токени        |
| `NavLink` (провери)                                                  | Сам определя кой линк е активен                                                        | Получава `active`; `SiteHeader` го изчислява                           |
| `InquiryForm` (провери)                                              | Може да съдържа `fetch`, валидация, състояние в един файл                              | Хук `useInquiryForm` в `hooks/`; компонентът само рисува               |
| `PriceCatalogSection` (провери)                                      | Може да форматира цени вътре                                                           | Форматира се в `loadPriceListPage`; компонентът получава готови низове |
| Id-та на секции (`#nachalo`, `#uslugi`, `#protses`, `#kontakti-cta`) | Записани в компонентите, а менюто ги знае от JSON. Две места, които трябва да съвпадат | Id-то идва от view model-а (prop), а не е написано в компонента        |
| `assembleHomePageViewModel.ts`                                       | Logic знае формата на props на `HomeTemplate` (т.е. зависи от UI)                      | Общи типове в `src/contracts/` (по-късно, не е спешно)                 |
| `loadSiteChrome.ts` в `marketing/`                                   | Header/footer са за целия сайт, не само маркетингови страници                          | Мести се в `src/site/chrome/`                                          |
| `parseHomeData.ts`                                                   | Валидира и `navigation`, който не е home                                               | Отделя се `parseNavigation`                                            |
| `home-hero.json` (бивш `home.json`)                                  | Footer copy вече е в `footer.json`                                                     | —                                                                      |
| `pricelist.json` и `price-list-page.json`                            | Почти еднакви имена, лесно се бъркат                                                   | `list-of-prices.json` и `pricing-page.json`                            |
| `app/design/page.tsx`                                                | Dev-only страница в production дървото на маршрутите                                   | Изтрий, или остави защитена с `notFound()` извън development           |

## 3. Основните проблеми (подредени по тежест)

1. **Слоят „PageBody“ дублира шаблоните** (6 файла). Две нива вършат работа на едно. Това е „мармаладът“, в който ровиш.
2. **6 компонента на грешно ниво** (таблицата в раздел 1 по-горе).
3. **Дублиране:** `ServicesGrid` ≈ `ServicesPageBody`; `FinalCta` ≈ `PriceListCta`; `AboutPageBody` ≈ `PrivacyPolicyPageBody`.
4. **Логика в CSS папката** (`theme/*.ts`).
5. **`organisms/` е плоска папка от 17 файла** от три различни рода (layout, секции на home, страничен код). Не се намира бързо.
6. **Данните не са чисти** (исторически footer copy в home; объркващи имена — частично оправени с `page-hero.json`, `home-hero.json`, `list-of-prices.json`).
7. **Logic зависи от UI типове** (нарушена посока).
8. **Нищо не пази правилата.** Без инструмент, който да вика, когато агентът (или ти) наруши посоката на импортите, мармаладът се връща за седмица.
9. **`/calculator` е 404**, а менюто и CTA сочат към него.
10. **Именуване:** `Hero` и `PageHero` лесно се бъркат; `HomeTemplate` срещу `XPageTemplate`; „site“ значи две неща (`src/site` и `theme/site`).
