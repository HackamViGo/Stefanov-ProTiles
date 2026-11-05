# План: нова структура и карта на компонентите

## 1. Нова структура на папките

```
content/                           ← DATA (само текст, числа, URL)
├── navigation.json
├── footer.json                    ← НОВ (излиза от home-hero.json)
├── home-hero.json, trust-points.json, services.json, projects.json, testimonials.json
├── page-hero.json, about.json, privacy-policy.json, contacts.json
├── list-of-prices.json            ← бивш pricelist.json / pricing-catalog.json
├── pricing-page.json              ← бивш price-list-page.json
└── calculator/                    ← още празна

src/
├── app/                           ← PAGES (тънки: loader → Template)
│   ├── layout.tsx
│   ├── page.tsx
│   ├── services/ projects/ price-list/ about-us/ privacy-policy/ contacts/
│   ├── calculator/                ← стъб (Фаза 5 в 02-fazi.md)
│   └── api/inquiry/route.ts
│
├── components/                    ← UI
│   ├── atoms/                     Button, Container, SkipLink, NavLink, Panel
│   ├── molecules/                 BrandLockup, SectionHeading, ServiceCard,
│   │                              ContactDetails, ThemeMenu, EmptyState
│   ├── organisms/
│   │   ├── layout/                SiteHeader, SiteFooter
│   │   ├── home/                  Hero, TrustStrip, ProcessSection,
│   │   │                          ProjectGallery, Testimonials
│   │   ├── services/              ServicesGrid
│   │   ├── pricing/               PriceCatalogSection
│   │   ├── contacts/              InquiryForm
│   │   └── shared/                PageHero, CtaBanner, ProseSection
│   └── templates/                 SiteShellTemplate, HomePageTemplate,
│                                  ServicesPageTemplate, ProjectsPageTemplate,
│                                  AboutPageTemplate, PrivacyPolicyPageTemplate,
│                                  PriceListPageTemplate, ContactsPageTemplate
│
├── hooks/                         ← поведение на клиента (НОВО)
│   ├── useMobileHeaderNav.ts
│   ├── useThemeChoice.ts          (бивш theme/themeChoice.ts)
│   └── useInquiryForm.ts
│
├── site/                          ← LOGIC (почти както е)
│   ├── shared/readContentJson.ts
│   ├── chrome/                    loadSiteChrome, parseNavigation   (НОВО)
│   ├── marketing/                 load*Page, parse*, mapCatalogItems
│   ├── pricing/  inquiry/  calculator/
│
├── contracts/                     ← по желание, по-късно: общи типове на view models
│
└── theme/                         ← само CSS и токени (без .ts)
```

**Принцип за търсене:** организмите са групирани по **къде се ползват** (`home/`, `pricing/`, `contacts/`…), а общите са в `shared/`. Така „къде е хедърът?“ → `organisms/layout/`.

## 2. Таблица: Компонент → Текущо ниво → Правилно ниво → Причина

| Компонент                                                                       | Текущо   | Правилно                          | Причина                                                               |
| ------------------------------------------------------------------------------- | -------- | --------------------------------- | --------------------------------------------------------------------- |
| `Button`                                                                        | atom     | atom                              | Един елемент                                                          |
| `Container`                                                                     | atom     | atom                              | Layout примитив                                                       |
| `SkipLink`                                                                      | atom     | atom                              | Един линк за a11y                                                     |
| `SectionHeading`                                                                | atom     | **molecule**                      | 3 текстови части                                                      |
| `NavLink`                                                                       | molecule | **atom**                          | Един линк; `active` като prop                                         |
| `NotePanel`                                                                     | molecule | **atom** → преименуван на `Panel` | Кутия около съдържание; общо име                                      |
| `BrandLockup`                                                                   | molecule | molecule                          | Лого + име                                                            |
| `ServiceCard`                                                                   | molecule | molecule                          | Снимка + текст + линк                                                 |
| `ContactDetails`                                                                | molecule | molecule                          | Малък показващ блок                                                   |
| `ThemeMenu`                                                                     | molecule | molecule                          | Малко UI състояние; записът в localStorage отива в хук                |
| _(нов)_ `EmptyState`                                                            | n/a      | **molecule**                      | Празно състояние на `/projects`                                       |
| `PriceCatalogSection`                                                           | molecule | **organism** (`pricing/`)         | Цяла секция                                                           |
| `PriceListCta`                                                                  | molecule | **изтрива се** → `CtaBanner`      | Дубликат на `FinalCta`                                                |
| `InquiryForm`                                                                   | molecule | **organism** (`contacts/`)        | Състояние + submit; логиката в `useInquiryForm`                       |
| `SiteHeader` / `SiteFooter`                                                     | organism | organism (`layout/`)              | Цял блок                                                              |
| `Hero`, `TrustStrip`, `ProcessSection`, `ProjectGallery`, `Testimonials`        | organism | organism (`home/`)                | Само преместване                                                      |
| `ServicesGrid`                                                                  | organism | organism (`services/`)            | Поема и ролята на `ServicesPageBody`                                  |
| `PageHero`                                                                      | organism | organism (`shared/`)              | Общ за вътрешните страници                                            |
| `FinalCta`                                                                      | organism | **`CtaBanner`** (`shared/`)       | Обединен с `PriceListCta`                                             |
| `AboutPageBody`, `PrivacyPolicyPageBody`                                        | organism | **`ProseSection`** (`shared/`)    | Една и съща форма                                                     |
| `ServicesPageBody`, `ProjectsPageBody`, `PriceListPageBody`, `ContactsPageBody` | organism | **изтриват се**                   | Шаблонът сглобява директно                                            |
| Шаблони (8 бр.)                                                                 | template | template                          | Преименуване `HomeTemplate` → `HomePageTemplate` (последен приоритет) |
| `page.tsx` файлове                                                              | page     | page                              | Вече са тънки; ок                                                     |
| `app/design/page.tsx`                                                           | page     | изтрий или защити                 | Dev-only                                                              |
