/**
 * @file layout gate: documents which app routes opt into dynamic rendering.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const APP_ROOT = join("src/app");

/** Route segment paths that intentionally opt into dynamic rendering. */
const DYNAMIC_ROUTE_MARKERS: { pagePath: string; marker: string }[] = [
  {
    pagePath: join("calculator", "page.tsx"),
    marker: "searchParams",
  },
];

function listPageFiles(dir: string, prefix = ""): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const relative = prefix === "" ? entry : `${prefix}/${entry}`;
    const absolute = join(dir, entry);
    const stats = statSync(absolute);
    if (stats.isDirectory()) {
      files.push(...listPageFiles(absolute, relative));
      continue;
    }
    if (entry === "page.tsx") {
      files.push(relative);
    }
  }
  return files;
}

describe("rendering mode contract", () => {
  it("allows searchParams only on the calculator page", () => {
    const pages = listPageFiles(APP_ROOT);
    const withSearchParams = pages.filter((pagePath) => {
      const source = readFileSync(join(APP_ROOT, pagePath), "utf8");
      return source.includes("searchParams");
    });
    expect(withSearchParams).toEqual(["calculator/page.tsx"]);
  });

  it("documents dynamic rendering markers on allowlisted pages", () => {
    for (const row of DYNAMIC_ROUTE_MARKERS) {
      const source = readFileSync(join(APP_ROOT, row.pagePath), "utf8");
      expect(source).toContain(row.marker);
    }
  });
});
