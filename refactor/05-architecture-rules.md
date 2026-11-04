# Съдържание за `.cursor/rules/architecture.mdc`

Във Фаза 1 създай файла `.cursor/rules/architecture.mdc` с **точно** съдържанието в блока по-долу (без тази уводна секция).

```markdown
---
description: Архитектура: Atomic Design + UI / Logic / Data
alwaysApply: true
---

# Слоеве

- DATA: `content/*.json`: само текст, числа, URL. Без логика.
- LOGIC: `src/site/**`: чете JSON, валидира, връща готови props. Чист TypeScript, без React.
- UI: `src/components/**` + `src/hooks/**` + `src/theme/**` (само CSS).
- PAGE: `src/app/**/page.tsx`: вика loader и подава резултата на Template. Нищо друго.

# Посока на импортите (само надолу)

page → template → organism → molecule → atom.
Atom не импортира компоненти. Molecule ползва само atoms. Organism: atoms + molecules.
Template: atoms + molecules + organisms. Без състояние и без реални текстове.
UI никога не импортира от `src/site`. Logic никога не импортира от UI.

# Кое ниво е новият компонент?

1. Един HTML елемент, без съдържание от сайта → atoms/
2. 2 до 4 атома с една малка задача → molecules/
3. Цял самостоятелен блок (може със състояние) → organisms/<къде-се-ползва>/
4. Подрежда организми без реални текстове → templates/
5. Шаблон + данни → app/<route>/page.tsx

# Забранено

- Български текст в .tsx (само в content/\*.json).
- fs, process.env, fetch на данни в компоненти.
- Компонент с име на страница (…PageBody) в organisms/.
- Нови „универсални“ компоненти с повече от 5 props или варианти, преди третата употреба.
- barrel файлове (index.ts), кръгови импорти.

# Преди да приключиш

Пусни `npm run check`. Ако arch/lint предупреждава, поправи, не заглушавай правилото.
Нов route = `app/x/page.tsx` + `XPageTemplate` + `loadXPage` + `content/x.json`.
```
