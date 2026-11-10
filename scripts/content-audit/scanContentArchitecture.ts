/**
 * @file non-visual content and validation audit rules.
 */

import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { listFilesUnder } from "./listFiles";
import { scopesForPath } from "./routeScope";
import type { AuditFinding, AuditRuleId } from "./types";

const CYRILLIC = /[\u0400-\u04FF]/;

function rel(repoRoot: string, absolutePath: string): string {
  return relative(repoRoot, absolutePath).replace(/\\/g, "/");
}

/**
 * Appends one finding with route scopes from {@link scopesForPath}.
 */
function pushFinding(
  repoRoot: string,
  bucket: AuditFinding[],
  ruleId: AuditRuleId,
  file: string,
  line: number,
  message: string,
): void {
  const repoRelative = rel(repoRoot, file);
  bucket.push({
    ruleId,
    file: repoRelative,
    line,
    message,
    scopes: scopesForPath(repoRelative),
  });
}

function scanLinesForCyrillic(
  repoRoot: string,
  bucket: AuditFinding[],
  ruleId: AuditRuleId,
  absolutePath: string,
): void {
  const lines = readFileSync(absolutePath, "utf8").split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (CYRILLIC.test(line)) {
      pushFinding(
        repoRoot,
        bucket,
        ruleId,
        absolutePath,
        index + 1,
        "Cyrillic user copy belongs in content/*.json, not here",
      );
    }
  }
}

function lineIndexOf(content: string, needle: string): number {
  const index = content.indexOf(needle);
  if (index < 0) {
    return 1;
  }
  return content.slice(0, index).split("\n").length;
}

/**
 * Runs all content-architecture audit rules against the repo.
 * Walks sources via {@link listFilesUnder}.
 *
 * @param repoRoot - Repository root (process.cwd() in CLI and tests).
 * @returns Findings; empty when the page-by-page fix plan is complete.
 */
export function scanContentArchitecture(repoRoot: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const srcRoot = join(repoRoot, "src");

  const uiFiles = listFilesUnder(srcRoot, [".tsx"]).filter((file) => {
    const path = rel(repoRoot, file);
    return (
      path.startsWith("src/ui/components/") || path.startsWith("src/app/")
    );
  });

  for (const file of uiFiles) {
    scanLinesForCyrillic(repoRoot, findings, "ui.cyrillic", file);
  }

  const logicTsFiles = listFilesUnder(join(srcRoot, "logic"), [".ts"]);
  for (const file of logicTsFiles) {
    scanLinesForCyrillic(repoRoot, findings, "logic.cyrillicUserCopy", file);
  }

  const brandPath = join(srcRoot, "ui/components/molecules/BrandLockup.tsx");
  const brandSource = readFileSync(brandPath, "utf8");
  if (
    brandSource.includes("STEFANOV") ||
    brandSource.includes("ProTiles Varna")
  ) {
    pushFinding(
      repoRoot,
      findings,
      "ui.hardcodedBrand",
      brandPath,
      lineIndexOf(brandSource, "STEFANOV"),
      "Brand lockup copy must come from site-meta/chrome loader props",
    );
  }
  if (
    brandSource.includes('"Open menu"') ||
    brandSource.includes('"Close menu"')
  ) {
    pushFinding(
      repoRoot,
      findings,
      "ui.enMenuFallback",
      brandPath,
      lineIndexOf(brandSource, "Open menu"),
      "Menu labels must use chrome-ui.json (no English fallbacks)",
    );
  }

  const heroPath = join(srcRoot, "ui/components/organisms/home/Hero.tsx");
  const heroSource = readFileSync(heroPath, "utf8");
  if (
    heroSource.includes("photoAlt: string") &&
    heroSource.includes('alt=""') &&
    !heroSource.includes("props.photoAlt")
  ) {
    pushFinding(
      repoRoot,
      findings,
      "ui.heroPhotoAlt",
      heroPath,
      lineIndexOf(heroSource, 'alt=""'),
      "Hero must apply photoAlt from content/home-hero.json to the image alt attribute",
    );
  }

  for (const sectionFile of [
    "ui/components/organisms/home/Testimonials.tsx",
    "ui/components/organisms/home/ProjectGallery.tsx",
  ]) {
    const absolute = join(srcRoot, sectionFile);
    const source = readFileSync(absolute, "utf8");
    const labelledBy = source.match(/aria-labelledby="([^"]+)"/);
    const headingId = labelledBy?.[1] ?? "";
    const hasHeadingId =
      source.includes(`id="${headingId}"`) ||
      source.includes(`titleId="${headingId}"`);
    if (labelledBy !== null && !hasHeadingId) {
      pushFinding(
        repoRoot,
        findings,
        "ui.ariaLabelledbyHeadingId",
        absolute,
        lineIndexOf(source, "aria-labelledby"),
        `Missing heading id="${labelledBy[1] ?? ""}" for aria-labelledby`,
      );
    }
  }

  const inquiryFormPath = join(
    srcRoot,
    "ui/components/organisms/contacts/InquiryForm.tsx",
  );
  const inquiryFormSource = readFileSync(inquiryFormPath, "utf8");
  if (inquiryFormSource.includes('"…"')) {
    pushFinding(
      repoRoot,
      findings,
      "ui.formMicroCopy",
      inquiryFormPath,
      lineIndexOf(inquiryFormSource, '"…"'),
      "Submitting indicator must come from contacts.json form labels",
    );
  }

  const inquiryFieldsPath = join(
    srcRoot,
    "ui/components/molecules/InquiryFormFields.tsx",
  );
  const inquiryFieldsSource = readFileSync(inquiryFieldsPath, "utf8");
  if (inquiryFieldsSource.includes(">—<")) {
    pushFinding(
      repoRoot,
      findings,
      "ui.formMicroCopy",
      inquiryFieldsPath,
      lineIndexOf(inquiryFieldsSource, ">—<"),
      "Empty select placeholder must come from contacts.json form labels",
    );
  }

  const chromeLoaderPath = join(srcRoot, "logic/site/loadSiteChrome.ts");
  const chromeLoaderSource = readFileSync(chromeLoaderPath, "utf8");
  if (chromeLoaderSource.includes("as ChromeUiData")) {
    pushFinding(
      repoRoot,
      findings,
      "chrome.uiUnvalidatedCast",
      chromeLoaderPath,
      lineIndexOf(chromeLoaderSource, "as ChromeUiData"),
      "chrome-ui.json must be parsed via parseChromeUi (like parseSiteMeta)",
    );
  }

  const layoutPath = join(srcRoot, "app/layout.tsx");
  const layoutSource = readFileSync(layoutPath, "utf8");
  if (layoutSource.includes(" · ")) {
    pushFinding(
      repoRoot,
      findings,
      "data.siteMetaTitleSeparator",
      layoutPath,
      lineIndexOf(layoutSource, " · "),
      "Document title separator must come from content/site/site-meta.json",
    );
  }

  const siteMetaPath = join(repoRoot, "content/site/site-meta.json");
  const siteMetaRaw = readFileSync(siteMetaPath, "utf8");
  const siteMeta = JSON.parse(siteMetaRaw) as Record<string, unknown>;
  if (typeof siteMeta["titleSeparator"] !== "string") {
    pushFinding(
      repoRoot,
      findings,
      "data.siteMetaTitleSeparator",
      siteMetaPath,
      1,
      "content/site/site-meta.json must define titleSeparator for layout metadata template",
    );
  }
  if (
    typeof siteMeta["brandLockup"] !== "object" ||
    siteMeta["brandLockup"] === null
  ) {
    pushFinding(
      repoRoot,
      findings,
      "data.siteMetaBrandLockup",
      siteMetaPath,
      1,
      "content/site/site-meta.json must define brandLockup { nameLine, tagline, ariaPrefix }",
    );
  }

  return findings;
}
