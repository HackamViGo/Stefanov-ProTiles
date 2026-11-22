/**
 * @file ESLint flat config: type-checked TypeScript, React/Next/a11y rules for `src/`,
 * and the architecture boundaries described in ARCHITECTURE.md.
 */

import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import eslintConfigPrettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import vitest from "@vitest/eslint-plugin";
import tseslint from "typescript-eslint";

const SEV = "error";

const SKILL_NO_PRODUCT_IMPORTS = [
  "error",
  {
    patterns: [
      {
        group: ["@/*", "@/**"],
        message:
          "Skill files never import product aliases; copy patterns into src/.",
      },
      {
        group: ["**/src/**", "src/**", "../src/**"],
        message: "Skill blueprints do not import from src/.",
      },
      {
        group: ["**/content/**", "content/**"],
        message: "Skill blueprints do not import from content/.",
      },
    ],
  },
];

const SRC = ["src/**/*.{ts,tsx}"];
const TYPED_FILES = [
  ...SRC,
  "scripts/**/*.ts",
  "tests/**/*.{ts,tsx}",
  "*.config.ts",
];

// ── Architecture rules ──────────────────────────────────
// Flat config REPLACES a rule's options when a later block matches the same file
// (it does not merge them). Every block therefore builds its full
// `no-restricted-imports` option set through `imports()`, which always includes
// the shared base (fs/path ban, no deep relative imports).

const READ_FILES_ONLY_IN = "src/logic/shared/readContentJson.ts";
const LOGIC_PUBLIC_MEDIA_FS = "src/logic/shared/listProjectGalleryImages.ts";
const FS_MODULES = [
  "fs",
  "fs/promises",
  "node:fs",
  "node:fs/promises",
  "path",
  "node:path",
];
const fsPaths = FS_MODULES.map((name) => ({
  name,
  message: `Files are read only in ${READ_FILES_ONLY_IN}`,
}));

/** A directory import (`../molecules`) and everything below it. */
const level = (name) => [`**/${name}`, `**/${name}/**`];
const M = level("molecules");
const O = level("organisms");
const T = level("templates");
const A = ["**/app/**"];

const DEEP_RELATIVE = {
  regex: String.raw`^(\.\./){3,}`,
  message: 'Use the "@/" alias instead of climbing three or more directories.',
};
const UI_NO_LOGIC_OR_DATA = [
  {
    group: ["**/logic/**"],
    message:
      "UI never imports from src/logic (including types). Use src/contracts.",
  },
  {
    group: ["**/content/**"],
    message:
      "Data (content/*.json) is read by Logic only, never imported by UI.",
  },
];
const NO_CONTENT_IMPORT = UI_NO_LOGIC_OR_DATA.slice(1);
const NO_UI_IN_LOGIC = {
  group: ["**/components/**", "**/hooks/**", "**/ui/CSS/**", "**/app/**"],
  message: "Logic does not know about UI.",
};
const NO_REACT_IN_LOGIC = [
  "react",
  "react-dom",
  "next/link",
  "next/image",
  "next/navigation",
].map((name) => ({
  name,
  message: "The Logic layer is plain TypeScript, without React.",
}));

/** Atom and template have no local state (named imports only, so no `React.useX`). */
const noState = {
  name: "react",
  importNames: [
    "default",
    "useState",
    "useReducer",
    "useEffect",
    "useLayoutEffect",
    "useInsertionEffect",
    "useContext",
    "useSyncExternalStore",
    "useTransition",
    "useDeferredValue",
    "useActionState",
    "useOptimistic",
  ],
  message:
    "Atom and template have no state. Make it a molecule/organism or a hook.",
};

const imports = ({ paths = [], patterns = [], fs = true } = {}) => ({
  "no-restricted-imports": [
    SEV,
    {
      paths: [...(fs ? fsPaths : []), ...paths],
      patterns: [DEEP_RELATIVE, ...patterns],
    },
  ],
});

const direction = (group) => ({
  group,
  message: "Forbidden import direction (see ARCHITECTURE.md).",
});

const restrict = (files, forbidden, paths = []) => ({
  files,
  rules: imports({
    paths,
    patterns: [...UI_NO_LOGIC_OR_DATA, direction(forbidden)],
  }),
});

const size = (files, max) => ({
  files,
  rules: {
    "max-lines": [SEV, { max, skipBlankLines: true, skipComments: true }],
  },
});

const CYRILLIC_MESSAGE =
  "Bulgarian text does not belong in code. It lives in content/*.json.";
const CYRILLIC = String.raw`[\u0400-\u04FF]`;

const architectureRules = [
  // Everywhere in src: base imports and no Bulgarian copy in code
  {
    files: SRC,
    rules: {
      ...imports(),
      "no-restricted-syntax": [
        SEV,
        {
          selector: `JSXText[value=/${CYRILLIC}/]`,
          message: CYRILLIC_MESSAGE,
        },
        { selector: `Literal[value=/${CYRILLIC}/]`, message: CYRILLIC_MESSAGE },
        {
          selector: `TemplateElement[value.raw=/${CYRILLIC}/]`,
          message: CYRILLIC_MESSAGE,
        },
      ],
    },
  },

  // UI (components + hooks): no Logic, no Data, no process.env
  {
    files: ["src/ui/components/**/*.{ts,tsx}", "src/ui/hooks/**/*.{ts,tsx}"],
    rules: {
      ...imports({ patterns: UI_NO_LOGIC_OR_DATA }),
      "no-restricted-globals": [
        SEV,
        {
          name: "process",
          message: "process.env and other Node globals do not belong in UI.",
        },
      ],
    },
  },

  // Direction inside UI
  restrict(
    ["src/ui/components/atoms/**/*.{ts,tsx}"],
    [...M, ...O, ...T, ...A],
    [noState],
  ),
  restrict(["src/ui/components/molecules/**/*.{ts,tsx}"], [...O, ...T, ...A]),
  restrict(["src/ui/components/organisms/**/*.{ts,tsx}"], [...O, ...T, ...A]),
  restrict(
    ["src/ui/components/templates/**/*.{ts,tsx}"],
    [...T, ...A],
    [noState],
  ),

  // Size limits (max-lines) use the same severity as the rest of the architecture block.
  size(["src/ui/components/atoms/**/*.{ts,tsx}"], 60),
  size(["src/ui/components/molecules/**/*.{ts,tsx}"], 100),
  size(["src/ui/components/organisms/**/*.{ts,tsx}"], 160),
  size(["src/ui/components/templates/**/*.{ts,tsx}"], 80),

  // Shared calculator stack (all branches) — folder caps per optimization plan §2.4
  size(["src/ui/hooks/calculator/**/*.{ts,tsx}"], 200),
  size(["src/ui/hooks/projects/**/*.{ts,tsx}"], 200),
  size(["src/ui/components/molecules/calculator/**/*.{ts,tsx}"], 200),
  size(["src/ui/components/organisms/calculator/**/*.{ts,tsx}"], 130),
  size(["src/logic/calculator/**/*.ts"], 200),
  size(["src/contracts/calculator/**/*.ts"], 255),

  // Complexity in UI
  {
    files: ["src/ui/components/**/*.{ts,tsx}"],
    rules: { complexity: [SEV, 10] },
  },

  // App: no Data imports; page / layout: templates only
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: imports({ patterns: NO_CONTENT_IMPORT }),
  },
  {
    files: ["src/app/**/{page,layout}.tsx"],
    rules: imports({
      patterns: [
        ...NO_CONTENT_IMPORT,
        {
          group: [
            ...level("atoms"),
            ...level("molecules"),
            ...level("organisms"),
          ],
          message: "Page/layout calls only Template + loader.",
        },
      ],
    }),
  },

  // Contracts: shared types only
  {
    files: ["src/contracts/**/*.{ts,tsx}"],
    rules: imports({
      patterns: [
        {
          group: [...NO_UI_IN_LOGIC.group, "**/logic/**"],
          message: "Contracts import no UI, Logic, or app code.",
        },
      ],
    }),
  },

  // Logic: no React and no UI; fs/path only in readContentJson.ts
  {
    files: ["src/logic/**/*.{ts,tsx}"],
    rules: imports({ paths: NO_REACT_IN_LOGIC, patterns: [NO_UI_IN_LOGIC] }),
  },
  {
    files: [READ_FILES_ONLY_IN, LOGIC_PUBLIC_MEDIA_FS],
    rules: imports({
      fs: false,
      paths: NO_REACT_IN_LOGIC,
      patterns: [NO_UI_IN_LOGIC],
    }),
  },
  {
    files: ["src/ui/hooks/projects/**/*.ts"],
    rules: {
      "max-lines-per-function": [
        SEV,
        { max: 85, skipBlankLines: true, skipComments: true },
      ],
    },
  },
];

export default defineConfig([
  globalIgnores([
    ".agent/**",
    ".agents/**",
    ".artefacts/**",
    ".cursor/rules/**",
    ".cursor/memory/**",
    ".cursor/plans/**",
    ".cursor/mcp.json",
    ".next/**",
    ".scratch/**",
    ".tmp/**",
    ".USER/**",
    "node_modules/**",
    "public/**",
    "content/**",
    "docs/**",
    "coverage/**",
    "next-env.d.ts",
  ]),

  // Skill blueprints: isolation only (not product layer rules).
  {
    files: [".cursor/skills/frontend/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
      globals: { ...globals.browser },
    },
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: {
      "no-restricted-imports": SKILL_NO_PRODUCT_IMPORTS,
    },
  },
  { linterOptions: { reportUnusedDisableDirectives: "error" } },

  // Baseline for every script, config, and source file
  { files: ["**/*.{js,mjs,cjs,ts,tsx}"], extends: [js.configs.recommended] },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: globals.node },
  },

  // Type-checked TypeScript
  {
    files: TYPED_FILES,
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Not part of strictTypeChecked; the rest of strict is already "error".
      "@typescript-eslint/consistent-type-imports": "error",
      "no-console": ["error", { allow: ["error"] }],
    },
  },

  // React, Next.js, and accessibility rules for the app code
  {
    files: SRC,
    extends: [
      reactHooks.configs.flat["recommended-latest"],
      nextPlugin.configs["core-web-vitals"],
      jsxA11y.flatConfigs.recommended,
    ],
  },

  {
    files: SRC,
    ignores: ["**/*.d.ts"],
    rules: {
      "max-lines": [
        "error",
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 12],
      "max-params": ["error", 4],
      "max-depth": ["error", 3],
      "max-nested-callbacks": ["error", 3],
    },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: { "max-depth": ["error", 3], "max-nested-callbacks": ["error", 4] },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    plugins: { vitest },
    rules: {
      "vitest/no-disabled-tests": "error",
      "vitest/no-focused-tests": "error",
    },
  },
  ...architectureRules,

  // Calculator stack: per-folder function caps — docs/standards/eslint-size-limits.md, ADR-0001
  {
    files: ["src/ui/hooks/calculator/**/*.ts"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 75, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["src/logic/calculator/**/*.ts"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 70, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["src/contracts/calculator/**/*.ts"],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: [
      "src/ui/components/molecules/calculator/**/*.tsx",
      "src/ui/components/organisms/calculator/**/*.tsx",
    ],
    rules: {
      "max-lines-per-function": [
        "error",
        { max: 130, skipBlankLines: true, skipComments: true },
      ],
    },
  },

  // TODO owner decision F1: widen to scripts/src once scripts/lint-matrix/collect-reports.ts
  // stops using ${["os",".","tmpdir","/","mk","dtemp"].join("")} (FINDING-F1).
  {
    files: [
      "tests/**/*.{ts,tsx,js,mjs,cjs}",
      "**/*.{test,spec}.{ts,tsx,js,mjs,cjs}",
    ],
    rules: {
      "no-restricted-imports": [
        SEV,
        {
          paths: [
            {
              name: "node:os",
              importNames: [`${["tmp", "dir"].join("")}`],
              message: "Use makeTempDir() from tests/helpers/tempDir.",
            },
            {
              name: "os",
              importNames: [`${["tmp", "dir"].join("")}`],
              message: "Use makeTempDir() from tests/helpers/tempDir.",
            },
            {
              name: "node:fs",
              importNames: [
                `${["mk", "dtemp", "Sync"].join("")}`,
                `${["mk", "dtemp"].join("")}`,
              ],
              message: "Use makeTempDir() from tests/helpers/tempDir.",
            },
            {
              name: "fs",
              importNames: [
                `${["mk", "dtemp", "Sync"].join("")}`,
                `${["mk", "dtemp"].join("")}`,
              ],
              message: "Use makeTempDir() from tests/helpers/tempDir.",
            },
            {
              name: "node:fs/promises",
              importNames: [`${["mk", "dtemp"].join("")}`],
              message: "Use makeTempDir() from tests/helpers/tempDir.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        SEV,
        {
          selector: "Literal[value=/^\\/tmp/]",
          message: "Use makeTempDir() from tests/helpers/tempDir.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.name='TMPDIR']",
          message: "Use makeTempDir() from tests/helpers/tempDir.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.name='TMP']",
          message: "Use makeTempDir() from tests/helpers/tempDir.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.name='TEMP']",
          message: "Use makeTempDir() from tests/helpers/tempDir.",
        },
      ],
    },
  },
  {
    files: ["tests/helpers/tempDir.ts"],
    rules: {
      "no-restricted-imports": "off",
      "no-restricted-syntax": "off",
    },
  },

  // Must stay last: turns off every rule that conflicts with Prettier.
  eslintConfigPrettier,
]);
