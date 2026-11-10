/**
 * @file DESIGN-SYSTEM.md — rejects hex and rgb outside src/ui/CSS/tokens.css
 * and src/ui/CSS/tokens/**. Extends stylelint-config-standard.
 * declaration-no-important stays on except src/ui/CSS/site/base.css
 * (prefers-reduced-motion). Unknown CSS custom properties fail the build.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const tree = JSON.parse(
  readFileSync(new URL("./project.config.json", import.meta.url), "utf8"),
);

const tokenPropertyFiles = [
  path.join(root, "src/ui/CSS/tokens/primitives.css"),
  path.join(root, "src/ui/CSS/tokens/scale.css"),
  path.join(root, "src/ui/CSS/tokens/themes.css"),
];

/** @type {import('stylelint').Config} */
const config = {
  defaultSeverity: "error",
  extends: ["stylelint-config-standard"],
  plugins: ["stylelint-value-no-unknown-custom-properties"],
  ignoreFiles: ["**/node_modules/**", "**/.next/**", "**/.cursor/**"],
  rules: {
    "at-rule-no-unknown": [
      true,
      {
        ignoreAtRules: [
          "theme",
          "config",
          "source",
          "utility",
          "variant",
          "custom-variant",
          "plugin",
        ],
      },
    ],
    "declaration-no-important": true,
    "color-no-hex": true,
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla"],
    // Prettier owns notation and empty lines. Class-pattern and specificity
    // rules fight Tailwind utility selectors in this codebase.
    "selector-max-class": null,
    "selector-class-pattern": null,
    "import-notation": null,
    "no-descending-specificity": null,
    "color-hex-length": null,
    "alpha-value-notation": null,
    "color-function-alias-notation": null,
    "color-function-notation": null,
    "custom-property-empty-line-before": null,
    "rule-empty-line-before": null,
    "csstools/value-no-unknown-custom-properties": [
      true,
      { importFrom: tokenPropertyFiles },
    ],
  },
  overrides: [
    {
      files: [tree.ui.tokens, "src/ui/CSS/tokens/**/*.css"],
      rules: {
        "color-no-hex": null,
        "function-disallowed-list": null,
        "custom-property-pattern": null,
        "value-keyword-case": null,
        "csstools/value-no-unknown-custom-properties": null,
      },
    },
    {
      files: ["src/ui/CSS/site/**/*.css"],
      rules: {
        "media-feature-range-notation": null,
        "no-duplicate-selectors": null,
        "property-no-vendor-prefix": null,
      },
    },
    {
      files: ["src/ui/CSS/site/base.css"],
      rules: { "declaration-no-important": null },
    },
  ],
};

export default config;
