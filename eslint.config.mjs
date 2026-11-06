import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

// ── Architecture rules ──────────────────────────────────
const SEV = "error"; // Phase 6 lockdown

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

// Atom and template have no local state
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
    "Atom and template have no state. Make it a molecule/organism or a hook.",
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
              "Files are read only in src/site/shared/readContentJson.ts",
          })),
          ...extraPaths,
        ],
        patterns: [
          {
            group: forbidden,
            message:
              "Forbidden import direction (see .cursor/rules/architecture.mdc).",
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

const architectureRules = [
  // Direction inside UI
  restrict(["src/components/atoms/**/*.{ts,tsx}"], [M, O, T, A], [noState]),
  restrict(["src/components/molecules/**/*.{ts,tsx}"], [O, T, A]),
  restrict(["src/components/organisms/**/*.{ts,tsx}"], [T, A]),
  restrict(["src/components/templates/**/*.{ts,tsx}"], [A], [noState]),

  // Size limits (max-lines) use the same severity as the rest of the architecture block.
  size(["src/components/atoms/**/*.{ts,tsx}"], 60),
  size(["src/components/molecules/**/*.{ts,tsx}"], 100),
  size(["src/components/organisms/**/*.{ts,tsx}"], 160),
  size(["src/components/templates/**/*.{ts,tsx}"], 80),

  // Copy and complexity in UI
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      complexity: [SEV, 10],
      "no-restricted-syntax": [
        SEV,
        {
          selector: "JSXText[value=/[А-Яа-я]/]",
          message:
            "Bulgarian text does not belong in the component. It lives in content/*.json.",
        },
        {
          selector: "Literal[value=/[А-Яа-я]/]",
          message:
            "Bulgarian text does not belong in the component. It lives in content/*.json.",
        },
      ],
    },
  },

  // Page / layout: templates only
  {
    files: ["src/app/**/{page,layout}.tsx"],
    rules: {
      "no-restricted-imports": [
        SEV,
        {
          patterns: [
            {
              group: ["**/atoms/**", "**/molecules/**", "**/organisms/**"],
              message: "Page/layout calls only Template + loader.",
            },
          ],
        },
      ],
    },
  },

  // Logic: no React and no UI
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
            message: "The Logic layer is plain TypeScript, without React.",
          })),
          patterns: [
            {
              group: [
                "**/components/**",
                "**/hooks/**",
                "**/theme/**",
                "**/app/**",
              ],
              message: "Logic does not know about UI.",
            },
          ],
        },
      ],
    },
  },
];

export default defineConfig([
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.ts", "tests/**/*.{ts,tsx}"],
  })),
  {
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.ts", "tests/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "no-console": ["error", { allow: ["error"] }],
    },
  },
  {
    linterOptions: { reportUnusedDisableDirectives: "error" },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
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
  eslintConfigPrettier,
  ...architectureRules,
  globalIgnores([
    ".cursor/**",
    ".next/**",
    "node_modules/**",
    "public/**",
    "content/**",
    "docs/**",
    "coverage/**",
  ]),
]);
