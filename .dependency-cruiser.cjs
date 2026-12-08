/**
 * @file Import-boundary config for dependency-cruiser (see docs/reference/gates.md).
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
          // WHY: dotfile configs (.dependency-cruiser.cjs, …) are read by tools, not imported.
          "(^|/)\\.[^/]+\\.(js|cjs|mjs|ts|json)$",
          // WHY: type declarations are picked up by tsc, not imported.
          "\\.d\\.ts$",
          // WHY: tsconfig is read by tsc, not imported.
          "(^|/)tsconfig\\.json$",
          // WHY: tool configs (eslint, vitest, next, …) are loaded by their tools.
          "\\.config\\.(js|cjs|mjs|ts)$",
          // WHY: Next.js app/ entries are wired by the framework, not TS import graph.
          "^src/app/",
          // WHY: Playwright specs are run by the runner, not imported from application code.
          "^tests/e2e/",
          // WHY: Local dev helper invoked by package scripts only.
          "^scripts/stop-dev\\.mjs$",
          // WHY: Agent skill blueprints are read by humans/agents, not compiled into src/.
          "^\\.cursor/skills/frontend/assets/blueprint/",
        ],
      },
      to: {},
    },

    // ── Direction inside UI (Atomic Design) ──────────────────
    {
      name: "atom-imports-no-component",
      severity: SEV,
      comment:
        "Files in atoms/ import no file in atoms/, molecules/, organisms/ or templates/.",
      from: { path: "^src/ui/components/atoms" },
      to: {
        path: "^src/ui/components/(atoms|molecules|organisms|templates)",
      },
    },
    {
      name: "molecule-imports-atoms-only",
      severity: SEV,
      comment: "A molecule imports atoms, never another molecule.",
      from: {
        path: "^src/ui/components/molecules",
        pathNot: [
          "^src/ui/components/molecules/projects/ProjectMasonryOverlay\\.tsx$",
          "^src/ui/components/molecules/projects/ProjectGalleryAccordion\\.tsx$",
        ],
      },
      to: { path: "^src/ui/components/molecules" },
    },
    {
      name: "issue-76-project-masonry-overlay-to-project-masonry-tile",
      severity: SEV,
      comment:
        "WHY: GitHub issue #76 — only ProjectMasonryOverlay→ProjectMasonryTile until refactor (C2-1).",
      from: {
        path: "^src/ui/components/molecules/projects/ProjectMasonryOverlay\\.tsx$",
      },
      to: {
        path: "^src/ui/components/molecules/",
        pathNot:
          "^src/ui/components/molecules/projects/ProjectMasonryTile\\.tsx$",
      },
    },
    {
      name: "issue-76-project-gallery-accordion-to-project-accordion-strip",
      severity: SEV,
      comment:
        "WHY: GitHub issue #76 — only ProjectGalleryAccordion→ProjectAccordionStrip until refactor (C2-1).",
      from: {
        path: "^src/ui/components/molecules/projects/ProjectGalleryAccordion\\.tsx$",
      },
      to: {
        path: "^src/ui/components/molecules/",
        pathNot:
          "^src/ui/components/molecules/projects/ProjectAccordionStrip\\.tsx$",
      },
    },
    {
      name: "molecule-imports-no-organisms-or-templates",
      severity: SEV,
      comment:
        "A molecule never imports an organism or a template (including issue #76 files).",
      from: { path: "^src/ui/components/molecules" },
      to: { path: "^src/ui/components/(organisms|templates)" },
    },
    {
      name: "organisms-no-upward",
      severity: SEV,
      comment: "An organism does not import templates.",
      from: { path: "^src/ui/components/organisms" },
      to: { path: "^src/ui/components/templates" },
    },
    {
      name: "organism-no-organism",
      severity: SEV,
      comment:
        "An organism imports molecules and atoms, never another organism or a template.",
      from: { path: "^src/ui/components/organisms" },
      to: { path: "^src/ui/components/(organisms|templates)" },
    },
    {
      name: "template-composes-organisms",
      severity: SEV,
      comment:
        "A template imports organisms, molecules and atoms, never another template.",
      from: { path: "^src/ui/components/templates" },
      to: { path: "^src/ui/components/templates/.+" },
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
      name: "ui-imports-contracts-only",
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
      comment:
        "Logic is plain TypeScript, without React or Next UI (type-only imports from next are ok).",
      from: { path: "^src/logic" },
      to: {
        path: "(^|node_modules/)(react|react-dom|next)(/|$)",
        dependencyTypesNot: ["type-only"],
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
      from: {
        path: "^(src|tests|scripts|content)/|^[^/]+\\.config\\.ts$",
        // WHY: gate-adr reads the protected-path list from .cursor/hooks/lib/rules.mjs (C2-8).
        pathNot: "^scripts/checks/gate-adr\\.ts$",
      },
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
    {
      name: "hooks-import-no-component",
      severity: SEV,
      comment:
        "src/ui/hooks imports no React components (C2-3: hooks are React state only).",
      from: { path: "^src/ui/hooks" },
      to: { path: "^src/ui/components" },
    },
    {
      name: "contracts-pure",
      severity: SEV,
      comment: "src/contracts imports neither src/ui nor src/logic.",
      from: { path: "^src/contracts" },
      to: { path: "^src/(ui|logic)" },
    },
    {
      name: "quantity-input-only-in-quantity-card",
      severity: SEV,
      comment: "Only QuantityCard imports QuantityInput (C2-7).",
      from: {
        path: "^src/",
        pathNot: "src/ui/components/molecules/QuantityCard\\.tsx$",
      },
      to: { path: "QuantityInput" },
    },
    {
      name: "contacts-no-calculator",
      severity: SEV,
      comment:
        "<contacts> code imports nothing from calculator contracts (K1-2).",
      from: {
        path: "^src/(app/contacts|logic/contacts|contracts/contacts|ui/components/.*/contacts)",
      },
      to: { path: "^src/contracts/calculator" },
    },
    {
      name: "not-to-dev-dependency",
      severity: SEV,
      comment:
        "Production code must not import npm devDependencies. WHY: only src/ is checked; scripts/ and tests/ may use devDependencies.",
      from: { path: "^src/" },
      to: { dependencyTypes: ["npm-dev"] },
    },
  ],

  options: {
    // WHY: Cruise tests/, scripts/, and root *.config.ts so layer rules apply to
    // tooling, not only src/. content/ and fs/path stay for data/IO rules.
    // .cursor/ stays so no-imports-from-cursor can see edges into agent assets;
    // nothing starts a scan there, so those files never become orphans.
    includeOnly:
      "^(src/|tests/|scripts/|content/|\\.cursor/|node_modules/|[^/]+\\.config\\.ts$|(node:)?(fs|path)(/|$))",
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
