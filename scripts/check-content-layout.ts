/**
 * @file enforces nine-folder content layout and cross-page read whitelist.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import {
  CONTENT_ROOT_ALLOWLIST,
  CONTENT_TOP_DIRS,
  EXPECTED_JSON_PATHS,
} from "../tests/logic/content/contentLayoutContract";

type WhitelistEntry = {
  path: string;
  owner: string;
  also_loaded_by: string[];
};

const SCAN_GLOBS = ["src/logic", "tests", "scripts/content-audit"] as const;

const CONTENT_READ =
  /readContentJson\(\s*["'`](content\/[^"'`]+)["'`]\s*\)|readFileSync\(\s*["'`](content\/[^"'`]+)["'`]/g;

/**
 * Maps a source file path to the page id that owns its loader logic.
 *
 * @param filePath - Repo-relative source path.
 * @returns Owning page id, or `test` / `audit` / `unknown`.
 */
export function pageIdForSourceFile(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/");
  if (normalized.includes("loadHomePage")) return "home";
  if (
    normalized.includes("loadServicesPage") ||
    normalized.includes("loadServiceDetailPage")
  ) {
    return "services";
  }
  if (normalized.includes("loadProjectsPage")) return "projects";
  if (normalized.includes("loadPriceListPage")) return "price-list";
  if (normalized.includes("loadAboutUsPage")) return "about-us";
  if (normalized.includes("loadPrivacyPolicyPage")) return "privacy-policy";
  if (normalized.includes("loadContactsPage")) return "contacts";
  if (
    normalized.includes("loadCalculatorPage") ||
    normalized.includes("recomputeEstimate") ||
    normalized.includes("loadInquiryCalculatorAppend")
  ) {
    return "calculator";
  }
  if (
    normalized.includes("loadSiteChrome") ||
    normalized.includes("loadSiteMeta") ||
    normalized.includes("loadPricingCatalog") ||
    normalized.includes("loadPricingDisplayLabels")
  ) {
    return "site";
  }
  if (normalized.startsWith("tests/") || normalized.includes("/tests/")) {
    return "test";
  }
  if (normalized.includes("content-audit")) return "audit";
  return "unknown";
}

function loadWhitelist(repoRoot: string): WhitelistEntry[] {
  const raw = readFileSync(
    join(repoRoot, "content/cross-page-whitelist.yaml"),
    "utf8",
  );
  const doc = parseYaml(raw) as { entries?: WhitelistEntry[] };
  return doc.entries ?? [];
}

function walkTsFiles(dir: string, out: string[]): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, name.name);
    if (name.isDirectory()) {
      if (name.name === "node_modules") continue;
      walkTsFiles(full, out);
    } else if (/\.(ts|tsx|mjs)$/.test(name.name)) {
      out.push(full);
    }
  }
}

function assertDiskLayout(repoRoot: string, errors: string[]): void {
  const contentDir = join(repoRoot, "content");
  if (!existsSync(contentDir)) {
    errors.push("content/ missing");
    return;
  }
  const entries = readdirSync(contentDir, { withFileTypes: true });
  const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
  for (const d of CONTENT_TOP_DIRS) {
    if (!dirs.includes(d)) errors.push(`missing content/${d}/`);
  }
  const extraDirs = dirs.filter(
    (d) => !(CONTENT_TOP_DIRS as readonly string[]).includes(d),
  );
  for (const d of extraDirs) errors.push(`unexpected content/${d}/`);
  const rootJson = entries
    .filter((e) => e.isFile() && e.name.endsWith(".json"))
    .map((e) => e.name);
  if (rootJson.length > 0) {
    errors.push(`loose JSON at content root: ${rootJson.join(", ")}`);
  }
  for (const p of EXPECTED_JSON_PATHS) {
    if (!existsSync(join(repoRoot, p))) errors.push(`missing ${p}`);
  }
  const rootFiles = entries.filter((e) => e.isFile()).map((e) => e.name);
  for (const f of rootFiles) {
    if (!CONTENT_ROOT_ALLOWLIST.has(f)) {
      errors.push(`unexpected content/${f}`);
    }
  }
}

function assertCrossPageReads(repoRoot: string, errors: string[]): void {
  const whitelist = loadWhitelist(repoRoot);
  const byPath = new Map(whitelist.map((e) => [e.path, e]));
  const files: string[] = [];
  for (const dir of SCAN_GLOBS) {
    walkTsFiles(join(repoRoot, dir), files);
  }
  for (const abs of files) {
    const rel = relative(repoRoot, abs).replace(/\\/g, "/");
    const pageId = pageIdForSourceFile(rel);
    const text = readFileSync(abs, "utf8");
    let match: RegExpExecArray | null;
    CONTENT_READ.lastIndex = 0;
    while ((match = CONTENT_READ.exec(text)) !== null) {
      const contentPath = match[1];
      if (contentPath === undefined) continue;
      if (contentPath.startsWith("content/site/")) continue;
      if (pageId === "test" || pageId === "audit" || pageId === "unknown") {
        continue;
      }
      const rest = contentPath.replace(/^content\//, "");
      const slash = rest.indexOf("/");
      if (slash === -1) {
        errors.push(`${rel}: invalid content path ${contentPath}`);
        continue;
      }
      const ownerFolder = rest.slice(0, slash);
      const relFile = rest;
      if (pageId === ownerFolder || pageId === "site") continue;
      const entry = byPath.get(relFile);
      const allowed =
        entry !== undefined &&
        entry.owner === ownerFolder &&
        entry.also_loaded_by.includes(pageId);
      if (!allowed) {
        errors.push(
          `${rel}: ${pageId} may not read ${contentPath} (owner ${ownerFolder})`,
        );
      }
    }
  }
}

/**
 * Collects content layout and cross-page read violations.
 *
 * @param repoRoot - Repository root.
 * @returns Human-readable issue messages.
 */
export function collectContentLayoutIssues(repoRoot: string): string[] {
  const errors: string[] = [];
  assertDiskLayout(repoRoot, errors);
  if (existsSync(join(repoRoot, "content"))) {
    assertCrossPageReads(repoRoot, errors);
  }
  return errors;
}

/**
 * Fails when content layout or cross-page reads violate ADR-0002 rules.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @throws When layout or whitelist rules fail.
 */
export function assertContentLayout(repoRoot: string = process.cwd()): void {
  const errors = collectContentLayoutIssues(repoRoot);
  if (errors.length > 0) {
    throw new Error(`check-content-layout:\n${errors.join("\n")}`);
  }
}

function main(): void {
  try {
    assertContentLayout();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-content-layout: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
