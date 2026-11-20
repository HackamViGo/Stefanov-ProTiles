# Template

Скелет на страница. Само подрежда organisms (и при нужда molecules/atoms). Без реални текстове и без собствена логика.

## Какво е

- Планът за сервиране: „хедър, hero, 3 секции, футър“ — без реалните ястия.
- Без `useState`, без hooks, без бизнес условия, без форматиране на данни.
- Чете се като меню от блокове.

## Примери

`HomePageTemplate`, `ServicesPageTemplate`, `ContactsPageTemplate`, `SiteShellTemplate`.

## Тест

Изглежда ли така?

```tsx
<>
  <PageHero {...} />
  <ServicesGrid {...} />
  <CtaBanner {...} />
</>
```

Ако има `.map()`, тежки `if (data.x)`, submit или state → работата е на organism, не на template.

## Забрани / червени флагове

| Виждаш                             | Значи                                          |
| ---------------------------------- | ---------------------------------------------- |
| `useState` / `useEffect` / hook    | Не е template                                  |
| Реални текстове в файла            | Данни изтекли                                  |
| `if` / `.map()` върху бизнес данни | Organism работа                                |
| Импорт от `src/logic`              | Page вика loader; template само получава props |

## Къде

`src/ui/components/templates/`. Импорти и размер: матрицата в `ARCHITECTURE.md`.
