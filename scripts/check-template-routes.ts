/**
 * @file verifies every app/<slug>/page.tsx pairs with ui/components/templates/<slug>/ (ADR-0003).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Main public routes — same set as `content/` top-level page slugs. */
export const PAGE_SLUGS = [
  "home",
  "about-us",
  "calculator",
  "contacts",
  "price-list",
  "privacy-policy",
  "projects",
  "services",
] as const;

const APP_ROOT = join("src", "app");
const TEMPLATES_ROOT = join("src", "ui", "components", "templates");
const LEGACY_COMPONENTS = join("src", "components");

function fail(message: string): never {
  throw new Error(`check-template-routes: ${message}`);
}

/**
 * Converts a kebab slug to PascalCase for template file names.
 *
 * @param slug - Route segment such as `price-list`.
 * @returns PascalCase prefix for `*PageTemplate.tsx` file names.
 */
export function pascalSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function assertTemplateFileForSlug(slug: string): void {
  const pagePath = join(APP_ROOT, slug, "page.tsx");
  if (!existsSync(pagePath)) {
    fail(`missing ${pagePath}`);
  }

  const templateDir = join(TEMPLATES_ROOT, slug);
  if (!existsSync(templateDir)) {
    fail(`missing template folder for slug "${slug}"`);
  }

  const expectedName = `${pascalSlug(slug)}PageTemplate.tsx`;
  if (!existsSync(join(templateDir, expectedName))) {
    fail(`missing ${join(templateDir, expectedName)}`);
  }
}

/**
 * App pages import templates and loaders only via @/ aliases (no deep relatives).
 *
 * @param slug - App route directory under `src/app/`.
 */
export function assertPageAliasImports(slug: string): void {
  const pagePath = join(APP_ROOT, slug, "page.tsx");
  const source = readFileSync(pagePath, "utf8");
  const importSpecs = [
    ...source.matchAll(
      /import\s+(?:type\s+)?[\s\S]*?\sfrom\s+["']([^"']+)["']/g,
    ),
  ].map((m) => m[1] as string);

  for (const spec of importSpecs) {
    if (spec === "react" || spec === "next") {
      continue;
    }
    if (spec.startsWith(".")) {
      fail(`${pagePath}: forbid relative import "${spec}"`);
    }
    if (spec.startsWith("@/ui/") || spec.startsWith("@/logic/")) {
      continue;
    }
    fail(`${pagePath}: unexpected import "${spec}"`);
  }

  const templateImport = `@/ui/components/templates/${slug}/`;
  if (!source.includes(templateImport)) {
    fail(`${pagePath}: must import page template from ${templateImport}`);
  }
}

/**
 * Enforces template mirroring, alias imports, and no legacy component tree.
 */
export function assertTemplateRoutes(): void {
  if (existsSync(LEGACY_COMPONENTS)) {
    fail("forbid src/components after Phase 5");
  }

  if (!existsSync(join(TEMPLATES_ROOT, "site", "SiteShellTemplate.tsx"))) {
    fail("missing templates/site/SiteShellTemplate.tsx");
  }

  const flatTemplates = readdirSync(TEMPLATES_ROOT, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith("PageTemplate.tsx"))
    .map((e) => e.name);
  if (flatTemplates.length > 0) {
    fail(`forbid flat templates at templates/ root: ${flatTemplates.join(", ")}`);
  }

  for (const slug of PAGE_SLUGS) {
    assertTemplateFileForSlug(slug);
    assertPageAliasImports(slug);
  }
}

function main(): void {
  try {
    assertTemplateRoutes();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-template-routes: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
