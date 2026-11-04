/** @type {import('dependency-cruiser').IConfiguration} */

// Phase 1: "warn" (report only). Phase 6: change to "error" (block).
const SEV = "error";

module.exports = {
  forbidden: [
    // ── General ───────────────────────────────────────────────
    {
      name: "no-circular",
      severity: SEV,
      comment: "Circular dependencies (A calls B, B calls A).",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-orphans",
      severity: "warn",
      comment: "File nobody uses: dead code or a duplicate.",
      from: {
        orphan: true,
        pathNot: [
          "(^|/)\\.[^/]+\\.(js|cjs|mjs|ts|json)$",
          "\\.d\\.ts$",
          "(^|/)tsconfig\\.json$",
          "\\.config\\.(js|cjs|mjs|ts)$",
          "^src/app/", // Next.js finds page/layout/route itself
        ],
      },
      to: {},
    },

    // ── Direction inside UI (Atomic Design) ──────────────────
    {
      name: "atoms-no-upward",
      severity: SEV,
      comment: "An atom does not import other levels.",
      from: { path: "^src/components/atoms" },
      to: { path: "^src/components/(molecules|organisms|templates)" },
    },
    {
      name: "molecules-no-upward",
      severity: SEV,
      comment: "A molecule uses only atoms.",
      from: { path: "^src/components/molecules" },
      to: { path: "^src/components/(organisms|templates)" },
    },
    {
      name: "organisms-no-upward",
      severity: SEV,
      comment: "An organism does not import templates.",
      from: { path: "^src/components/organisms" },
      to: { path: "^src/components/templates" },
    },

    // ── UI ↔ Logic ↔ Data ──────────────────────────────────
    {
      name: "ui-no-logic",
      severity: SEV,
      comment: "UI does not call Logic. Data arrives via props from page.tsx.",
      from: { path: "^src/(components|hooks)" },
      to: { path: "^src/site", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "ui-types-from-logic",
      severity: "warn",
      comment:
        "UI takes only TYPES from Logic. Goal: types live in src/contracts.",
      from: { path: "^src/components" },
      to: { path: "^src/site", dependencyTypes: ["type-only"] },
    },
    {
      name: "logic-no-ui",
      severity: SEV,
      comment: "Logic does not know about UI.",
      from: { path: "^src/site" },
      to: { path: "^src/(components|hooks|theme|app)" },
    },
    {
      name: "logic-no-react",
      severity: SEV,
      comment: "Logic is plain TypeScript, without React or Next UI.",
      from: { path: "^src/site" },
      to: {
        path: "node_modules/(react|react-dom)/|node_modules/next/(link|image|navigation)",
      },
    },
    {
      name: "only-logic-reads-files",
      severity: SEV,
      comment: "Files are read only in src/site (readContentJson).",
      from: { path: "^src", pathNot: "^src/site/" },
      to: { dependencyTypes: ["core"], path: "^(node:)?(fs|path)(/|$)" },
    },
    {
      name: "no-content-json-in-ui",
      severity: SEV,
      comment: "JSON from content/ is not imported in UI or pages.",
      from: { path: "^src/(components|hooks|app)" },
      to: { path: "^content/" },
    },
    {
      name: "pages-only-templates",
      severity: SEV,
      comment: "page/layout uses only templates and loaders.",
      from: { path: "^src/app/.*(page|layout)\\.tsx$" },
      to: { path: "^src/components/(atoms|molecules|organisms)" },
    },
  ],

  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true, // needed to distinguish type-only imports
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
    },
  },
};
