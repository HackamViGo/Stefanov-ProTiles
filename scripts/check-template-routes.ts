/**
 * @file verifies every app/<slug>/page.tsx pairs with ui/components/templates/<slug>/ (ADR-0003).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PAGE_SLUGS } from "./architecture/pageSlugs";

function appRoot(repoRoot: string): string {
  return join(repoRoot, "src", "app");
}

function templatesRoot(repoRoot: string): string {
  return join(repoRoot, "src", "ui", "components", "templates");
}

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

function assertTemplateFileForSlug(slug: string, repoRoot: string): void {
  const pagePath = join(appRoot(repoRoot), slug, "page.tsx");
  if (!existsSync(pagePath)) {
    fail(`missing ${relative(repoRoot, pagePath).replace(/\\/g, "/")}`);
  }

  const templateDir = join(templatesRoot(repoRoot), slug);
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
 * @param pagePath - Repo-relative page file path for error messages.
 * @param slug - App route directory under `src/app/`.
 * @param source - Full page source text.
 */
export function assertPageImportSpecs(
  pagePath: string,
  slug: string,
  source: string,
): void {
  const importSpecs = [
    ...source.matchAll(
      /import\s+(?:type\s+)?[\s\S]*?\sfrom\s+["']([^"']+)["']/g,
    ),
  ].map((m) => m[1] as string);

  for (const spec of importSpecs) {
    if (spec === "react" || spec === "next" || spec.startsWith("next/")) {
      continue;
    }
    if (spec.startsWith(".")) {
      fail(`${pagePath}: forbid relative import "${spec}"`);
    }
    if (spec.startsWith("@/logic/")) {
      continue;
    }
    const templatesPrefix = "@/ui/components/templates/";
    if (spec.startsWith(templatesPrefix)) {
      continue;
    }
    if (spec.startsWith("@/ui/")) {
      fail(
        `${pagePath}: app page may import only ${templatesPrefix}* and @/logic/*, not "${spec}"`,
      );
    }
    fail(`${pagePath}: unexpected import "${spec}"`);
  }

  const templateImport = `@/ui/components/templates/${slug}/`;
  if (!source.includes(templateImport)) {
    fail(`${pagePath}: must import page template from ${templateImport}`);
  }
}

/**
 * App pages import templates and loaders only via @/ aliases (no deep relatives).
 *
 * @param slug - App route directory under `src/app/`.
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertPageAliasImports(
  slug: string,
  repoRoot: string = process.cwd(),
): void {
  const pagePath = join(appRoot(repoRoot), slug, "page.tsx");
  const source = readFileSync(pagePath, "utf8");
  const displayPath = relative(repoRoot, pagePath).replace(/\\/g, "/");
  assertPageImportSpecs(displayPath, slug, source);
}

/**
 * Top-level app slug for a `page.tsx` path (`services/[slug]/page.tsx` → `services`).
 *
 * @param pagePath - Absolute path to `page.tsx`.
 * @param repoRoot - Repository root.
 * @returns First segment under `src/app/`.
 */
export function owningSlugFromPagePath(
  pagePath: string,
  repoRoot: string,
): string {
  const rel = relative(appRoot(repoRoot), pagePath).replace(/\\/g, "/");
  const [owningSlug] = rel.split("/");
  if (!owningSlug || owningSlug === "page.tsx") {
    fail(`cannot derive owning slug from ${rel}`);
  }
  return owningSlug;
}

/**
 * Lists every `page.tsx` under `src/app` (including nested route segments).
 *
 * @param repoRoot - Repository root.
 * @returns Absolute page file paths.
 */
export function listAppPageFiles(repoRoot: string): string[] {
  const root = appRoot(repoRoot);
  const pages: string[] = [];

  function walk(dir: string): void {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (entry.name === "page.tsx") {
        pages.push(full);
      }
    }
  }

  if (existsSync(root)) {
    walk(root);
  }
  return pages.sort();
}

/**
 * Import rules for any app `page.tsx` (top-level or nested).
 *
 * @param pagePath - Absolute path to `page.tsx`.
 * @param repoRoot - Repository root.
 */
export function assertAppPageImportRules(
  pagePath: string,
  repoRoot: string = process.cwd(),
): void {
  if (!existsSync(pagePath)) {
    fail(`missing ${relative(repoRoot, pagePath).replace(/\\/g, "/")}`);
  }
  const owningSlug = owningSlugFromPagePath(pagePath, repoRoot);
  const source = readFileSync(pagePath, "utf8");
  const displayPath = relative(repoRoot, pagePath).replace(/\\/g, "/");
  assertPageImportSpecs(displayPath, owningSlug, source);
}

/**
 * Enforces template mirroring, alias imports, and no legacy component tree.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @throws When mirroring or import rules fail.
 */
export function assertTemplateRoutes(repoRoot: string = process.cwd()): void {
  const legacy = join(repoRoot, "src", "components");
  if (existsSync(legacy)) {
    fail("forbid src/components after Phase 5");
  }

  const templates = templatesRoot(repoRoot);
  if (!existsSync(join(templates, "site", "SiteShellTemplate.tsx"))) {
    fail("missing templates/site/SiteShellTemplate.tsx");
  }

  const flatTemplates = readdirSync(templates, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith("PageTemplate.tsx"))
    .map((e) => e.name);
  if (flatTemplates.length > 0) {
    fail(
      `forbid flat templates at templates/ root: ${flatTemplates.join(", ")}`,
    );
  }

  for (const slug of PAGE_SLUGS) {
    assertTemplateFileForSlug(slug, repoRoot);
    assertPageAliasImports(slug, repoRoot);
  }

  for (const pagePath of listAppPageFiles(repoRoot)) {
    assertAppPageImportRules(pagePath, repoRoot);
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
