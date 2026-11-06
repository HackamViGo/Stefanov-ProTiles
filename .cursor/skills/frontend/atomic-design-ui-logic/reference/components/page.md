# Page

Шаблонът с реални данни. Единственото „лепило“ между Logic и UI.

## Какво е

- В Next.js: `src/app/…/page.tsx` (и `layout.tsx` по същите правила за импорти).
- Прави **само три неща**: вика loader (`src/site`), получава готови props, подава ги на template.
- Не сглобява atoms/molecules/organisms директно.

## Поток

```
content/*.json  →  src/site/loadXPage  →  page.tsx  →  XPageTemplate  →  UI
```

## Нов route

`app/x/page.tsx` + `XPageTemplate` + `loadXPage` + `content/x.json`

## Тест

Над лимита за page в матрицата на `SKILL.md`? Нещо е на грешното място.

## Забрани / червени флагове

| Виждаш                              | Значи                             |
| ----------------------------------- | --------------------------------- |
| Импорт на atom/molecule/organism    | Ползвай само template             |
| Чете JSON/`fs` в page вместо loader | Логиката е в `src/site`           |
| Бизнес UI логика в page             | Изнеси в organism/hook или loader |

## Къде

`src/app/`. Импорти, размер и правилата за Logic / Data / hooks: матрицата в `SKILL.md`.
