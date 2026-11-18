/**
 * @file layout gate: documents dynamic rendering for nonce CSP (ADR-0005).
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const APP_ROOT = join("src/app");
const LAYOUT = join("src/app/layout.tsx");
const PROXY = join("src/proxy.ts");
const THEME_BOOT = join("src/ui/hooks/site/ThemeBootInlineScript.tsx");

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
  it("allows searchParams only on calculator and contacts pages", () => {
    const pages = listPageFiles(APP_ROOT);
    const withSearchParams = pages.filter((pagePath) => {
      const source = readFileSync(join(APP_ROOT, pagePath), "utf8");
      return source.includes("searchParams");
    });
    expect(withSearchParams).toEqual([
      "calculator/page.tsx",
      "contacts/page.tsx",
    ]);
  });

  it("documents sitewide dynamic rendering via proxy nonce and theme boot headers()", () => {
    const proxy = readFileSync(PROXY, "utf8");
    const themeBoot = readFileSync(THEME_BOOT, "utf8");
    const layout = readFileSync(LAYOUT, "utf8");
    expect(proxy).toMatch(/buildContentSecurityPolicy/);
    expect(proxy).toMatch(/x-nonce/);
    expect(themeBoot).toMatch(/headers\s*\(/);
    expect(themeBoot).toMatch(/x-nonce/);
    expect(layout).toMatch(/ThemeBootInlineScript/);
  });
});
