/**
 * @file TREE.md — single import-boundary config (replaces legacy .dependency-cruiser.mjs).
 * Paths align with project.config.json; extra rules cover app/actions, contracts, and data I/O.
 */

/** @type {import('dependency-cruiser').IConfiguration} */

const SEV = "error";

/** App files allowed to call Logic (loaders, API, server actions). */
const APP_LOGIC_GATE = [
  "(^|/)page\\.tsx$",
  "(^|/)layout\\.tsx$",
  "(^|/)route\\.ts$",
  "^src/app/api/",
  "EstimateActions\\.ts$",
  "actions\\.ts$",
];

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
      severity: SEV,
      comment: "File nobody uses: dead code or a duplicate.",
      from: {
        orphan: true,
        pathNot: [
          "(^|/)\\.[^/]+\\.(js|cjs|mjs|ts|json)$",
          "\\.d\\.ts$",
          "(^|/)tsconfig\\.json$",
          "\\.config\\.(js|cjs|mjs|ts)$",
          "^src/app/",
          "^src/contracts/",
          // ARCH-001 expansion: Playwright entry specs and CLI stop helper.
          "^tests/e2e/",
          "^scripts/stop-dev\\.mjs$",
          "^scripts/check-hooks-untouched\\.mjs$",
          "^scripts/agent-archive-task\\.mjs$",
          "^\\.cursor/skills/frontend/assets/blueprint/",
        ],
      },
      to: {},
    },

    // ── Direction inside UI (Atomic Design) ──────────────────
    {
      name: "atoms-no-upward",
      severity: SEV,
      comment: "An atom does not import other levels.",
      from: { path: "^src/ui/components/atoms" },
      to: { path: "^src/ui/components/(molecules|organisms|templates)" },
    },
    {
      name: "molecules-no-upward",
      severity: SEV,
      comment:
        "A molecule uses only atoms (and sibling molecules in the same folder).",
      from: { path: "^src/ui/components/molecules" },
      to: { path: "^src/ui/components/(organisms|templates)" },
    },
    // Same-domain folder is one segment under molecules/ (e.g. calculator/). The rule uses
    // dependency-cruiser group matching: captures in from.path are substituted into to.path
    // and to.pathNot ($1 = that folder name). This is not a JavaScript RegExp backreference;
    // see matchers.mjs replaceGroupPlaceholders in dependency-cruiser.
    {
      name: "molecules-no-cross-folder",
      severity: SEV,
      comment:
        "A molecule does not import molecules from another domain folder. $1 in to.path/to.pathNot is filled from the from.path capture group (see dependency-cruiser group matching; not JavaScript RegExp \\1).",
      from: { path: "^src/ui/components/molecules/([^/]+)/" },
      to: {
        path: "^src/ui/components/molecules/([^/]+)/",
        pathNot: "^src/ui/components/molecules/$1/",
      },
    },
    {
      name: "calculator-molecules-no-molecule-tsx",
      severity: SEV,
      comment:
        "A calculator molecule does not import another molecule component. Shared .ts helpers in the same folder stay allowed. The organism composes molecules.",
      from: { path: "^src/ui/components/molecules/calculator/" },
      to: { path: "^src/ui/components/molecules/calculator/.+\\.tsx$" },
    },
    {
      name: "organisms-no-upward",
      severity: SEV,
      comment: "An organism does not import templates.",
      from: { path: "^src/ui/components/organisms" },
      to: { path: "^src/ui/components/templates" },
    },
    {
      name: "organisms-no-organism",
      severity: SEV,
      comment: "An organism uses atoms and molecules, not other organisms.",
      from: { path: "^src/ui/components/organisms" },
      to: { path: "^src/ui/components/organisms/" },
    },
    {
      name: "templates-no-template-tsx",
      severity: SEV,
      comment: "Templates do not import other template components.",
      from: { path: "^src/ui/components/templates" },
      to: { path: "^src/ui/components/templates/.+\\.tsx$" },
    },
    {
      name: "templates-no-organism-type-files",
      severity: SEV,
      comment: "Template prop types live under templates/, not organisms/.",
      from: { path: "^src/ui/components/templates" },
      to: {
        path: "^src/ui/components/organisms/.+(Props|Types)\\.ts$",
      },
    },

    // ── Contracts (shared types + pure session helpers) ───────
    {
      name: "contracts-no-ui",
      severity: SEV,
      comment: "Contracts do not import UI or app routes.",
      from: { path: "^src/contracts" },
      to: { path: "^src/(ui/|app)" },
    },
    {
      name: "contracts-no-logic",
      severity: SEV,
      comment: "Contracts do not import Logic (no fs, no loaders).",
      from: { path: "^src/contracts" },
      to: { path: "^src/logic" },
    },

    // ── UI ↔ Logic ↔ Data ──────────────────────────────────
    {
      name: "ui-no-logic",
      severity: SEV,
      comment:
        "UI does not call Logic. Data arrives via props, contracts, or server actions.",
      from: { path: "^src/ui/(components|hooks)" },
      to: { path: "^src/logic", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "ui-types-from-logic",
      severity: SEV,
      comment: "UI does not take types from Logic — use src/contracts.",
      from: { path: "^src/ui/(components|hooks)" },
      to: { path: "^src/logic", dependencyTypes: ["type-only"] },
    },
    {
      name: "app-no-logic",
      severity: SEV,
      comment:
        "App calls Logic only from page, layout, API routes, and *Actions.ts server modules.",
      from: {
        path: "^src/app",
        pathNot: APP_LOGIC_GATE,
      },
      to: { path: "^src/logic", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "ui-no-app",
      severity: SEV,
      comment: "UI does not import app routes — except server action modules.",
      from: { path: "^src/ui/(components|hooks)" },
      to: {
        path: "^src/app/",
        pathNot: "(EstimateActions|actions)\\.ts$",
      },
    },
    {
      name: "logic-no-ui",
      severity: SEV,
      comment: "Logic does not know about UI.",
      from: { path: "^src/logic" },
      to: { path: "^src/(ui/|app)" },
    },
    {
      name: "logic-no-react",
      severity: SEV,
      comment: "Logic is plain TypeScript, without React or Next UI.",
      from: { path: "^src/logic" },
      to: {
        path: "(^|node_modules/)(react|react-dom|next)(/|$)",
      },
    },
    {
      name: "only-logic-reads-files",
      severity: SEV,
      comment:
        "Files are read only in src/logic/shared/readContentJson.ts and listProjectGalleryImages.ts.",
      from: {
        path: "^src",
        pathNot:
          "^src/logic/shared/(readContentJson|listProjectGalleryImages)\\.ts$",
      },
      to: { dependencyTypes: ["core"], path: "^(node:)?(fs|path)(/|$)" },
    },
    {
      name: "only-logic-reads-content-json",
      severity: SEV,
      comment:
        "Only Logic (and tests exercising that module) may import readContentJson.",
      from: { pathNot: "^src/logic/|^tests/" },
      to: { path: "^src/logic/shared/readContentJson" },
    },
    {
      name: "no-content-json-in-ui",
      severity: SEV,
      comment: "JSON from content/ is not imported in UI, templates, or pages.",
      from: { path: "^src/(ui/components|ui/hooks|app)" },
      to: { path: "^content/" },
    },
    {
      name: "theme-does-not-read-data",
      severity: SEV,
      comment: "Theme is CSS only; it does not import Data.",
      from: { path: "^src/ui/CSS" },
      to: { path: "^content/" },
    },
    {
      name: "pages-only-templates",
      severity: SEV,
      comment: "page/layout uses only templates and loaders.",
      from: { path: "^src/app/.*(page|layout)\\.tsx$" },
      to: { path: "^src/ui/components/(atoms|molecules|organisms)" },
    },
    {
      name: "no-legacy-site-tree",
      severity: SEV,
      comment: "src/site was replaced by src/logic in Phase 3.",
      from: { path: "^src/site" },
      to: {},
    },
    {
      name: "no-imports-to-legacy-site",
      severity: SEV,
      comment: "Do not import from src/site after Phase 3.",
      from: {},
      to: { path: "^src/site" },
    },
    {
      name: "no-legacy-components-tree",
      severity: SEV,
      comment: "src/components was replaced by src/ui/components in Phase 5.",
      from: { path: "^src/components" },
      to: {},
    },
    {
      name: "no-imports-to-legacy-components",
      severity: SEV,
      comment: "Do not import from src/components after Phase 5.",
      from: {},
      to: { path: "^src/components" },
    },
    {
      name: "no-legacy-hooks-tree",
      severity: SEV,
      comment: "src/hooks was replaced by src/ui/hooks in Phase 5.",
      from: { path: "^src/hooks" },
      to: {},
    },
    {
      name: "no-imports-to-legacy-hooks",
      severity: SEV,
      comment: "Do not import from src/hooks after Phase 5.",
      from: {},
      to: { path: "^src/hooks" },
    },
    {
      name: "no-skill-imports-from-product",
      severity: SEV,
      comment:
        "Skill blueprints are agent patterns; never import src/ or content/.",
      from: { path: "^\\.cursor/skills/frontend/" },
      to: { path: "^(src|content)/" },
    },
    {
      name: "no-imports-from-cursor",
      severity: SEV,
      comment:
        ".cursor/ is agent tooling (skills, blueprints, rules, hooks, memory). Project code never imports it; blueprints there are read-only for agents and never compiled into the project.",
      from: { path: "^(src|tests|scripts|content)/|^[^/]+\\.config\\.ts$" },
      to: { path: "^\\.cursor/" },
    },
    {
      name: "temp-helper-tests-only",
      severity: SEV,
      comment:
        "tests/helpers/tempDir.ts is test infrastructure; never import from src/ or scripts/.",
      from: { pathNot: "^tests/" },
      to: { path: "^tests/helpers/tempDir" },
    },
  ],

  options: {
    // ARCH-001 (revision 3): expand graph beyond src/ to tests/, scripts/, and
    // root *.config.ts so tooling/tests cannot silently bypass layer rules.
    // content/ and fs/path stay so data/IO rules can match.
    // .cursor/ stays so the no-imports-from-cursor rule can see edges into it;
    // nothing starts a scan there, so it never becomes an orphan.
    includeOnly:
      "^(src/|tests/|scripts/|content/|\\.cursor/|[^/]+\\.config\\.ts$|(node:)?(fs|path)(/|$))",
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
    },
  },
};
