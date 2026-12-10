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
  ignoreFiles: [
    // WHY: third-party CSS; not linted by this project.
    "**/node_modules/**",
    // WHY: Next build output; regenerated every build.
    "**/.next/**",
    // WHY: IDE/agent config tree; not product CSS.
    "**/.cursor/**",
  ],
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
    // WHY: site CSS uses BEM names (block__element--modifier); the standard
    // kebab-case pattern rejects about 290 of them.
    "selector-class-pattern": null,
    // WHY: globals.css imports with plain strings (`@import "tailwindcss"`), the
    // form Tailwind v4 documents; the rule wants url().
    "import-notation": null,
    // WHY: projects/gallery.css styles the lightbox variant of a button before
    // its base selector (30 hits); reordering changes the cascade.
    "no-descending-specificity": null,
    // WHY: tokens/primitives.css keeps six-digit hex (#000000, #ffffff) so all
    // primitives have one width.
    "color-hex-length": null,
    // WHY: tokens/primitives.css groups custom properties with blank lines.
    "custom-property-empty-line-before": null,
    "csstools/value-no-unknown-custom-properties": [
      true,
      { importFrom: tokenPropertyFiles },
    ],
  },
  overrides: [
    {
      files: [tree.ui.tokens, "src/ui/CSS/tokens/**/*.css"],
      rules: {
        // WHY: token primitives define the only allowed hex/rgb sources.
        "color-no-hex": null,
        "function-disallowed-list": null,
        // WHY: token files name raw custom properties before themes consume them.
        "custom-property-pattern": null,
        // WHY: token keywords are case-sensitive vendor names.
        "value-keyword-case": null,
        // WHY: tokens declare properties unknown until themes import them.
        "csstools/value-no-unknown-custom-properties": null,
      },
    },
    {
      files: ["src/ui/CSS/site/**/*.css"],
      rules: {
        // WHY: brand.css and footer.css use min-/max-width media features.
        "media-feature-range-notation": null,
        // WHY: header.css declares .site-nav__link--active twice (state, then
        // breakpoint).
        "no-duplicate-selectors": null,
        // WHY: hero.css needs -webkit-background-clip / -webkit-text-fill-color
        // for gradient text.
        "property-no-vendor-prefix": null,
      },
    },
    {
      files: ["src/ui/CSS/site/base.css"],
      rules: {
        // WHY: prefers-reduced-motion resets need !important over animations.
        "declaration-no-important": null,
      },
    },
  ],
};

export default config;
