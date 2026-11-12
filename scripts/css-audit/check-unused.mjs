/**
 * @file fails CI when site CSS selectors are unused in src TS/TSX.
 */

import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PurgeCSS } from "purgecss";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const presentationDirs = ["site", "projects"].map((segment) =>
  path.join(root, "src/ui/CSS", segment),
);

const cssFiles = presentationDirs.flatMap((dir) =>
  readdirSync(dir)
    .filter((name) => name.endsWith(".css"))
    .map((name) => path.join(dir, name)),
);

const results = await new PurgeCSS().purge({
  content: [
    path.join(root, "src/**/*.{ts,tsx,js,jsx}"),
    path.join(root, "src/ui/CSS/globals.css"),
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
    greedy: [/^button/, /^site-nav/, /^theme-menu/, /^calculator-/],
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

process.stdout.write("check-css-unused: no unused site selectors\n");
