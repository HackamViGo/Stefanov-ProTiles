# ESLint правила и скриптове

## 1. Инсталация

При Next.js ESLint най-вероятно вече е инсталиран. Не добавяй нови пакети.

В `eslint.config.mjs` **не пипай каквото вече има**. Добави в края блока по-долу и го включи в експортирания масив (`export default [...existing, ...architectureRules]`). Ако имаш `.eslintrc.json` (стар формат), кажи на Cursor да го пренапише на flat config, без да губи правила.

Предположение: алиасът `@/` сочи към `src/`. Провери в `tsconfig.json`.

## 2. Архитектурни правила

```js
// ── Архитектурни правила ──────────────────────────────────
const SEV = "warn"; // Фаза 6 → "error"

const FS = [
  "fs",
  "fs/promises",
  "node:fs",
  "node:fs/promises",
  "path",
  "node:path",
];
const M = "**/molecules/**";
const O = "**/organisms/**";
const T = "**/templates/**";
const A = "**/app/**";

// Атом и шаблон нямат собствено състояние
const noState = {
  name: "react",
  importNames: [
    "useState",
    "useReducer",
    "useEffect",
    "useLayoutEffect",
    "useContext",
  ],
  message:
    "Атом и шаблон нямат състояние. Направи го молекула/организъм или хук.",
};

const restrict = (files, forbidden, extraPaths = []) => ({
  files,
  rules: {
    "no-restricted-imports": [
      SEV,
      {
        paths: [
          ...FS.map((name) => ({
            name,
            message:
              "Файлове се четат само в src/site/shared/readContentJson.ts",
          })),
          ...extraPaths,
        ],
        patterns: [
          {
            group: forbidden,
            message:
              "Забранена посока на импорт (виж za-agenta/01-plan-struktura.md).",
          },
        ],
      },
    ],
  },
});

const size = (files, max) => ({
  files,
  rules: {
    "max-lines": [SEV, { max, skipBlankLines: true, skipComments: true }],
  },
});

export const architectureRules = [
  // Посока вътре в UI
  restrict(["src/components/atoms/**/*.{ts,tsx}"], [M, O, T, A], [noState]),
  restrict(["src/components/molecules/**/*.{ts,tsx}"], [O, T, A]),
  restrict(["src/components/organisms/**/*.{ts,tsx}"], [T, A]),
  restrict(["src/components/templates/**/*.{ts,tsx}"], [A], [noState]),

  // Размер: „атом по-сложен от организъм“ светва като предупреждение
  size(["src/components/atoms/**/*.{ts,tsx}"], 60),
  size(["src/components/molecules/**/*.{ts,tsx}"], 100),
  size(["src/components/organisms/**/*.{ts,tsx}"], 160),
  size(["src/components/templates/**/*.{ts,tsx}"], 80),

  // Текстове и сложност в UI
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      complexity: [SEV, 10],
      "no-restricted-syntax": [
        SEV,
        {
          selector: "JSXText[value=/[А-Яа-я]/]",
          message:
            "Български текст не се пише в компонента. Той живее в content/*.json.",
        },
        {
          selector: "Literal[value=/[А-Яа-я]/]",
          message:
            "Български текст не се пише в компонента. Той живее в content/*.json.",
        },
      ],
    },
  },

  // Page / layout: само шаблони
  {
    files: ["src/app/**/{page,layout}.tsx"],
    rules: {
      "no-restricted-imports": [
        SEV,
        {
          patterns: [
            {
              group: ["**/atoms/**", "**/molecules/**", "**/organisms/**"],
              message: "Page/layout вика само Template + loader.",
            },
          ],
        },
      ],
    },
  },

  // Logic: без React и без UI
  {
    files: ["src/site/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        SEV,
        {
          paths: [
            "react",
            "react-dom",
            "next/link",
            "next/image",
            "next/navigation",
          ].map((name) => ({
            name,
            message: "Logic слоят е чист TypeScript, без React.",
          })),
          patterns: [
            {
              group: [
                "**/components/**",
                "**/hooks/**",
                "**/theme/**",
                "**/app/**",
              ],
              message: "Logic не знае за UI.",
            },
          ],
        },
      ],
    },
  },
];
```

## 3. Бележки

1. Правилото за кирилица е `warn` и може да хване `aria-label` на български написан в кода. Това също е сигнал (и той трябва да е в JSON).
2. Забраната „UI не вика `src/site`“ е само в Dependency Cruiser, защото той различава _type-only_ импорти (позволени временно), а ESLint не.

## 4. Скриптове в `package.json`

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "arch": "depcruise src --config .dependency-cruiser.cjs",
    "check": "npm run typecheck && npm run lint && npm run arch && npm run build"
  }
}
```

`npm run check` е командата **след всяка промяна**. Зелено = можеш да commit-неш.
