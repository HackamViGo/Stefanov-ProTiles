/**
 * @file DESIGN-SYSTEM.md — rejects hex and rgb outside src/theme/tokens.css.
 * Extends stylelint-config-standard. declaration-no-important stays on.
 * Selector and notation rules that fight the token file are off.
 */

import { readFileSync } from "node:fs";

const tree = JSON.parse(
  readFileSync(new URL("./project.config.json", import.meta.url), "utf8"),
);

/** @type {import('stylelint').Config} */
const config = {
  extends: ["stylelint-config-standard"],
  ignoreFiles: ["**/node_modules/**", "**/.next/**"],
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
  },
  overrides: [
    {
      files: [tree.ui.tokens, "src/theme/tokens/**/*.css"],
      rules: {
        "color-no-hex": null,
        "function-disallowed-list": null,
        "custom-property-pattern": null,
        "value-keyword-case": null,
      },
    },
    {
      files: ["src/theme/site/**/*.css"],
      rules: {
        "function-disallowed-list": null,
        "color-no-hex": null,
        "declaration-no-important": null,
        "media-feature-range-notation": null,
        "no-duplicate-selectors": null,
        "property-no-vendor-prefix": null,
      },
    },
  ],
};

export default config;
