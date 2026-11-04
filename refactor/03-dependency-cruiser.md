# Dependency Cruiser

## 1. Инсталация

```bash
npm i -D dependency-cruiser
```

## 2. Файл `.dependency-cruiser.cjs` (в корена на проекта)

```js
/** @type {import('dependency-cruiser').IConfiguration} */

// Фаза 1: "warn" (само показва). Фаза 6: смени на "error" (блокира).
const SEV = "warn";

module.exports = {
  forbidden: [
    // ── Общи ───────────────────────────────────────────────
    {
      name: "no-circular",
      severity: SEV,
      comment: "Кръгови зависимости (A вика B, B вика A).",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-orphans",
      severity: "warn",
      comment: "Файл, който никой не ползва: мъртъв код или дубликат.",
      from: {
        orphan: true,
        pathNot: [
          "(^|/)\\.[^/]+\\.(js|cjs|mjs|ts|json)$",
          "\\.d\\.ts$",
          "(^|/)tsconfig\\.json$",
          "\\.config\\.(js|cjs|mjs|ts)$",
          "^src/app/", // Next.js сам намира page/layout/route
        ],
      },
      to: {},
    },

    // ── Посока вътре в UI (Atomic Design) ──────────────────
    {
      name: "atoms-no-upward",
      severity: SEV,
      comment: "Атомът не импортира други нива.",
      from: { path: "^src/components/atoms" },
      to: { path: "^src/components/(molecules|organisms|templates)" },
    },
    {
      name: "molecules-no-upward",
      severity: SEV,
      comment: "Молекулата ползва само атоми.",
      from: { path: "^src/components/molecules" },
      to: { path: "^src/components/(organisms|templates)" },
    },
    {
      name: "organisms-no-upward",
      severity: SEV,
      comment: "Организмът не импортира шаблони.",
      from: { path: "^src/components/organisms" },
      to: { path: "^src/components/templates" },
    },

    // ── UI ↔ Logic ↔ Data ──────────────────────────────────
    {
      name: "ui-no-logic",
      severity: SEV,
      comment: "UI не вика Logic. Данните идват през props от page.tsx.",
      from: { path: "^src/(components|hooks)" },
      to: { path: "^src/site", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "ui-types-from-logic",
      severity: "warn",
      comment:
        "UI взима само ТИПОВЕ от Logic. Цел: типовете да са в src/contracts.",
      from: { path: "^src/components" },
      to: { path: "^src/site", dependencyTypes: ["type-only"] },
    },
    {
      name: "logic-no-ui",
      severity: SEV,
      comment: "Logic не знае за UI.",
      from: { path: "^src/site" },
      to: { path: "^src/(components|hooks|theme|app)" },
    },
    {
      name: "logic-no-react",
      severity: SEV,
      comment: "Logic е чист TypeScript, без React и Next UI.",
      from: { path: "^src/site" },
      to: {
        path: "node_modules/(react|react-dom)/|node_modules/next/(link|image|navigation)",
      },
    },
    {
      name: "only-logic-reads-files",
      severity: SEV,
      comment: "Файлове се четат само в src/site (readContentJson).",
      from: { path: "^src", pathNot: "^src/site/" },
      to: { dependencyTypes: ["core"], path: "^(node:)?(fs|path)(/|$)" },
    },
    {
      name: "no-content-json-in-ui",
      severity: SEV,
      comment: "JSON от content/ не се импортира в UI или в страница.",
      from: { path: "^src/(components|hooks|app)" },
      to: { path: "^content/" },
    },
    {
      name: "pages-only-templates",
      severity: SEV,
      comment: "page/layout ползва само шаблони и loaders.",
      from: { path: "^src/app/.*(page|layout)\\.tsx$" },
      to: { path: "^src/components/(atoms|molecules|organisms)" },
    },
  ],

  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true, // нужно, за да различава type-only импорти
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
    },
  },
};
```

## 3. Как се чете резултатът

`npm run arch` печата `from → to` и името на правилото.

Пример: `src/components/molecules/InquiryForm.tsx → src/site/inquiry/...` · `ui-no-logic` значи „формата вика логика директно“.
