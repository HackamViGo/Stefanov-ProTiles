/**
 * @file validates routes, media paths, and pricing catalog shape in content/.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PRICING_SECTION_ORDER } from "../../src/logic/shared/pricingTypes";
import { listFilesUnder } from "./listFiles";

/** One content reference audit hit. */
export type ContentReferenceFinding = {
  /** Rule id for filtering in tests. */
  rule:
    | "content.route"
    | "content.media"
    | "content.pageHero"
    | "content.documentTitle"
    | "pricing.sectionLabel"
    | "pricing.code"
    | "pricing.unit";
  /** Human-readable detail. */
  message: string;
};

const INNER_ROUTE_KEYS = [
  "services",
  "projects",
  "about-us",
  "privacy-policy",
  "price-list",
  "calculator",
  "contacts",
] as const;

/** Routes with hero copy in page-hero.json (calculator uses calculator-page.json). */
const PAGE_HERO_ROUTE_KEYS = [
  "services",
  "projects",
  "about-us",
  "privacy-policy",
  "price-list",
  "contacts",
] as const;

const DOCUMENT_TITLE_KEYS = ["home", ...INNER_ROUTE_KEYS] as const;

type ProjectRoutes = Record<string, string>;

function loadRoutes(root: string): Set<string> {
  const config = JSON.parse(
    readFileSync(join(root, "project.config.json"), "utf8"),
  ) as { ui: { routes: ProjectRoutes } };
  return new Set(Object.keys(config.ui.routes));
}

function loadJson(root: string, relative: string): unknown {
  return JSON.parse(readFileSync(join(root, relative), "utf8")) as unknown;
}

function visitStrings(
  value: unknown,
  ctx: { file: string; keyPath: string },
  onString: (text: string, ctx: { file: string; keyPath: string }) => void,
): void {
  if (typeof value === "string") {
    onString(value, ctx);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      visitStrings(
        entry,
        { ...ctx, keyPath: `${ctx.keyPath}[${String(index)}]` },
        onString,
      );
    });
    return;
  }
  if (typeof value === "object" && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      visitStrings(
        child,
        { ...ctx, keyPath: `${ctx.keyPath}.${key}` },
        onString,
      );
    }
  }
}

function normalizeInternalPath(raw: string): string {
  const pathOnly = raw.split(/[?#]/)[0] ?? raw;
  return pathOnly.replace(/\/+$/, "") || "/";
}

function isInternalContentPath(text: string): boolean {
  return text.startsWith("/") && !text.startsWith("//");
}

function walkContentJson(
  root: string,
  onString: (text: string, ctx: { file: string; keyPath: string }) => void,
): void {
  const contentDir = join(root, "content");
  for (const abs of listFilesUnder(contentDir, [".json"])) {
    const rel = abs
      .slice(root.length + 1)
      .split("\\")
      .join("/");
    const data = JSON.parse(readFileSync(abs, "utf8")) as unknown;
    visitStrings(data, { file: rel, keyPath: "" }, onString);
  }
}

function collectLinkFindings(
  root: string,
  routes: Set<string>,
): ContentReferenceFinding[] {
  const findings: ContentReferenceFinding[] = [];
  walkContentJson(root, (text, ctx) => {
    const leaf = ctx.keyPath.split(".").pop() ?? "";
    const isHrefKey = leaf === "href" || leaf.endsWith("Href");
    if (!isHrefKey || !isInternalContentPath(text)) return;
    if (text.startsWith("/media/")) return;

    const path = normalizeInternalPath(text);
    if (!routes.has(path)) {
      findings.push({
        rule: "content.route",
        message: `${ctx.file}${ctx.keyPath}: href "${text}" is not a registered route`,
      });
    }
  });
  return findings;
}

function collectMediaFindings(root: string): ContentReferenceFinding[] {
  const findings: ContentReferenceFinding[] = [];
  walkContentJson(root, (text, ctx) => {
    if (!text.startsWith("/media/")) return;
    const disk = join(root, "public", text.slice(1));
    if (!existsSync(disk)) {
      findings.push({
        rule: "content.media",
        message: `${ctx.file}${ctx.keyPath}: missing file public${text}`,
      });
    }
  });
  return findings;
}

function collectPageHeroFindings(root: string): ContentReferenceFinding[] {
  const findings: ContentReferenceFinding[] = [];
  const raw = loadJson(root, "content/site/page-hero.json");
  if (typeof raw !== "object" || raw === null) {
    return [
      {
        rule: "content.pageHero",
        message: "content/page-hero.json must be a JSON object",
      },
    ];
  }
  const keys = new Set(Object.keys(raw));
  for (const required of PAGE_HERO_ROUTE_KEYS) {
    if (!keys.has(required)) {
      findings.push({
        rule: "content.pageHero",
        message: `content/page-hero.json missing key "${required}"`,
      });
    }
  }
  for (const key of keys) {
    if (
      !PAGE_HERO_ROUTE_KEYS.includes(
        key as (typeof PAGE_HERO_ROUTE_KEYS)[number],
      )
    ) {
      findings.push({
        rule: "content.pageHero",
        message: `content/page-hero.json unknown key "${key}" (expected only inner marketing routes)`,
      });
    }
  }
  return findings;
}

function collectDocumentTitleFindings(root: string): ContentReferenceFinding[] {
  const findings: ContentReferenceFinding[] = [];
  const raw = loadJson(root, "content/site/site-meta.json");
  if (typeof raw !== "object" || raw === null) {
    return [
      {
        rule: "content.documentTitle",
        message: "content/site/site-meta.json must be a JSON object",
      },
    ];
  }
  const record = raw as Record<string, unknown>;
  const titles = record["documentTitles"];
  if (typeof titles !== "object" || titles === null) {
    return [
      {
        rule: "content.documentTitle",
        message: "content/site/site-meta.json documentTitles must be an object",
      },
    ];
  }
  const keys = new Set(Object.keys(titles));
  for (const required of DOCUMENT_TITLE_KEYS) {
    if (!keys.has(required)) {
      findings.push({
        rule: "content.documentTitle",
        message: `content/site/site-meta.json documentTitles missing "${required}"`,
      });
    }
  }
  for (const key of keys) {
    if (
      !DOCUMENT_TITLE_KEYS.includes(key as (typeof DOCUMENT_TITLE_KEYS)[number])
    ) {
      findings.push({
        rule: "content.documentTitle",
        message: `content/site/site-meta.json documentTitles unknown key "${key}"`,
      });
    }
  }
  return findings;
}

type CatalogRow = {
  code?: unknown;
  unit?: unknown;
  section?: unknown;
  visibility?: unknown;
};

function collectPricingFindings(root: string): ContentReferenceFinding[] {
  const findings: ContentReferenceFinding[] = [];
  const catalog = loadJson(root, "content/site/list-of-prices.json") as {
    items?: unknown;
  };
  const labels = loadJson(root, "content/site/pricing-display-labels.json") as {
    units?: Record<string, unknown>;
    sectionLabels?: Record<string, unknown>;
  };

  const items = Array.isArray(catalog.items)
    ? (catalog.items as CatalogRow[])
    : [];
  const units = labels.units ?? {};
  const sectionLabels = labels.sectionLabels ?? {};

  const codes = new Map<string, number>();
  const sectionsUsed = new Set<string>();

  for (const [index, item] of items.entries()) {
    const code = item.code;
    if (typeof code === "string" && code.trim() !== "") {
      const count = (codes.get(code) ?? 0) + 1;
      codes.set(code, count);
    } else {
      findings.push({
        rule: "pricing.code",
        message: `content/list-of-prices.json items[${String(index)}] missing code`,
      });
    }

    const unit = item.unit;
    if (typeof unit !== "string" || unit.trim() === "") {
      findings.push({
        rule: "pricing.unit",
        message: `content/list-of-prices.json items[${String(index)}] (${String(code)}) missing unit`,
      });
    } else {
      const label = units[unit];
      if (typeof label !== "string" || label.trim() === "") {
        findings.push({
          rule: "pricing.unit",
          message: `content/pricing-display-labels.json units missing label for "${unit}" (item ${String(code)})`,
        });
      }
    }

    if (item.visibility === "public" && typeof item.section === "string") {
      sectionsUsed.add(item.section);
    }
  }

  for (const [code, count] of codes) {
    if (count > 1) {
      findings.push({
        rule: "pricing.code",
        message: `content/list-of-prices.json duplicate code "${code}" (${String(count)} rows)`,
      });
    }
  }

  for (const sectionId of sectionsUsed) {
    const label = sectionLabels[sectionId];
    if (typeof label !== "string" || label.trim() === "") {
      findings.push({
        rule: "pricing.sectionLabel",
        message: `content/pricing-display-labels.json sectionLabels missing heading for section "${sectionId}"`,
      });
    }
    if (
      !PRICING_SECTION_ORDER.includes(
        sectionId as (typeof PRICING_SECTION_ORDER)[number],
      )
    ) {
      findings.push({
        rule: "pricing.sectionLabel",
        message: `content/list-of-prices.json uses unknown section "${sectionId}" (not in PRICING_SECTION_ORDER)`,
      });
    }
  }

  return findings;
}

/**
 * Scans content JSON for broken routes, missing media, metadata keys, and pricing shape.
 *
 * @param root - Repository root.
 * @returns Findings to assert empty in Vitest.
 */
export function scanContentReferences(root: string): ContentReferenceFinding[] {
  const routes = loadRoutes(root);
  return [
    ...collectLinkFindings(root, routes),
    ...collectMediaFindings(root),
    ...collectPageHeroFindings(root),
    ...collectDocumentTitleFindings(root),
    ...collectPricingFindings(root),
  ];
}

/**
 * Formats findings for assertion output.
 *
 * @param findings - Scan output.
 * @returns Multi-line summary.
 */
export function formatContentReferenceFindings(
  findings: ContentReferenceFinding[],
): string {
  return findings.map((f) => `[${f.rule}] ${f.message}`).join("\n");
}
