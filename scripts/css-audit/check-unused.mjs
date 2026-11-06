/**
 * @file Fail CI when site CSS selectors are unused in src/ TSX/TS.
 * Uses PurgeCSS rejected list (Context7 /fullhuman/purgecss).
 */

import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PurgeCSS } from "purgecss";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const siteCssDir = path.join(root, "src/theme/site");

const cssFiles = readdirSync(siteCssDir)
  .filter((name) => name.endsWith(".css"))
  .map((name) => path.join(siteCssDir, name));

const results = await new PurgeCSS().purge({
  content: [
    path.join(root, "src/**/*.{ts,tsx,js,jsx}"),
    path.join(root, "src/app/globals.css"),
  ],
  css: cssFiles,
  rejected: true,
  safelist: {
    standard: [
      "html",
      "body",
      "mobile-nav-open",
      /^data-theme/,
      /^data-theme-choice/,
    ],
    deep: [/^data-theme/, /^\[data-theme/],
    greedy: [/^button/, /^calculator-choice/, /^site-nav/, /^theme-menu/],
  },
});

const unused = [];
for (const result of results) {
  const rejected = result.rejected ?? [];
  if (rejected.length === 0) continue;
  const file = path.relative(root, result.file ?? "unknown.css");
  for (const selector of rejected) {
    unused.push(`${file}: ${selector}`);
  }
}

if (unused.length > 0) {
  console.error(`Unused CSS selectors (${String(unused.length)}):\n`);
  for (const line of unused) {
    console.error(`  ${line}`);
  }
  process.exit(1);
}

console.log("check-css-unused: no unused site selectors");
