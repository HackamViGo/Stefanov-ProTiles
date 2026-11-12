/**
 * @file verifies src/app/layout.tsx imports only the sitewide shell allowlist (ADR-0003).
 */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LAYOUT_PATH = join("src", "app", "layout.tsx");

/** Sitewide shell imports — fonts, globals, theme boot, site chrome template, sitewide loaders. */
const ALLOWED_IMPORTS = new Set([
  "react",
  "next",
  "next/font/google",
  "@/ui/components/templates/site/SiteShellTemplate",
  "@/logic/site/loadSiteChrome",
  "@/logic/site/loadSiteMeta",
  "@/ui/hooks/site/ThemeBootInlineScript",
  "@/ui/CSS/globals.css",
]);

const FORBIDDEN_PATTERNS: { regex: RegExp; message: string }[] = [
  {
    regex: /organisms\//,
    message: "layout must not import organisms",
  },
  {
    regex: /molecules\//,
    message: "layout must not import molecules",
  },
  {
    regex: /atoms\//,
    message: "layout must not import atoms",
  },
  {
    regex: /templates\/(?!site\/)/,
    message: "layout must not import page templates",
  },
  {
    regex: /@\/logic\/(?!site\/(loadSiteChrome|loadSiteMeta))/,
    message: "layout may only call sitewide site chrome loaders",
  },
];

function fail(message: string): never {
  throw new Error(`check-layout-shell: ${message}`);
}

/**
 * Extracts module specifiers from static import declarations in a TSX file.
 *
 * @param source - File text to scan for import declarations.
 * @returns Resolved module specifiers in source order.
 */
export function extractImportSources(source: string): string[] {
  const sources: string[] = [];
  const patterns = [
    /import\s+(?:type\s+)?[\s\S]*?\sfrom\s+["']([^"']+)["']/g,
    /import\s+["']([^"']+)["']/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const spec = match[1];
      if (spec !== undefined) {
        sources.push(spec);
      }
    }
  }
  return sources;
}

/**
 * Enforces shell-only imports and forbidden page-body patterns in layout source.
 *
 * @param layoutPath - Path label used in error text.
 * @param source - Root layout TSX source.
 */
export function assertLayoutShellSource(
  layoutPath: string,
  source: string,
): void {
  if (source.match(/PageTemplate/)) {
    fail("layout must not reference *PageTemplate components");
  }

  for (const { regex, message } of FORBIDDEN_PATTERNS) {
    if (regex.test(source)) {
      fail(message);
    }
  }

  for (const spec of extractImportSources(source)) {
    if (spec.startsWith(".") || spec.startsWith("..")) {
      fail(`forbid relative import "${spec}" — use @/ aliases`);
    }
    if (!ALLOWED_IMPORTS.has(spec)) {
      fail(`unexpected import "${spec}" in ${layoutPath}`);
    }
  }
}

/**
 * Enforces shell-only imports and forbidden page-body patterns in layout.tsx.
 */
export function assertLayoutShell(): void {
  if (!existsSync(LAYOUT_PATH)) {
    fail(`missing ${LAYOUT_PATH}`);
  }
  const source = readFileSync(LAYOUT_PATH, "utf8");
  assertLayoutShellSource(LAYOUT_PATH, source);
}

function main(): void {
  try {
    assertLayoutShell();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-layout-shell: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
