/**
 * @file validates `content/services/<slug>.json` for detail pages.
 */

import type {
  ServiceDetailCta,
  ServiceDetailPageData,
  ServiceDetailSection,
  ServiceDetailSlug,
  ServiceDetailSubsection,
} from "../../contracts/services/serviceDetailPage";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";
import type { ServiceDetailReveal } from "../../contracts/services/serviceDetailBands";
import { parseServiceDetailBands } from "./parseServiceDetailBands";

function parseIntroStatement(
  intro: Record<string, unknown>,
  label: string,
): boolean {
  for (const key of Object.keys(intro)) {
    if (key !== "paragraphs" && key !== "statement") {
      throw new Error(`${label}.intro.${key} is not a known intro field`);
    }
  }
  const statement = intro["statement"];
  if (statement !== undefined && statement !== true) {
    throw new Error(`${label}.intro.statement must be true when present`);
  }
  return statement === true;
}

function parseStringArray(raw: unknown, path: string): string[] {
  if (!Array.isArray(raw)) {
    throw new Error(`${path} must be an array`);
  }
  return raw.map((entry, index) => {
    assertNonEmptyString(entry, `${path}[${String(index)}]`);
    return entry;
  });
}

function parseSubsection(raw: unknown, path: string): ServiceDetailSubsection {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["title"], `${path}.title`);
  const paragraphs = parseStringArray(
    record["paragraphs"],
    `${path}.paragraphs`,
  );
  if (paragraphs.length === 0) {
    throw new Error(`${path}.paragraphs must not be empty`);
  }
  return { title: record["title"], paragraphs };
}

function optionalStringArray(raw: unknown, path: string): string[] | undefined {
  if (raw === undefined) return undefined;
  return parseStringArray(raw, path);
}

function parseSubsections(
  raw: unknown,
  path: string,
): ServiceDetailSubsection[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    throw new Error(`${path} must be an array`);
  }
  return raw.map((entry, index) =>
    parseSubsection(entry, `${path}[${String(index)}]`),
  );
}

function sectionHasBody(section: ServiceDetailSection): boolean {
  return (
    (section.paragraphs?.length ?? 0) > 0 ||
    (section.bullets?.length ?? 0) > 0 ||
    (section.subsections?.length ?? 0) > 0
  );
}

function parseSection(raw: unknown, path: string): ServiceDetailSection {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["title"], `${path}.title`);
  const section: ServiceDetailSection = { title: record["title"] };
  const paragraphs = optionalStringArray(
    record["paragraphs"],
    `${path}.paragraphs`,
  );
  if (paragraphs !== undefined) section.paragraphs = paragraphs;
  const bullets = optionalStringArray(record["bullets"], `${path}.bullets`);
  if (bullets !== undefined) section.bullets = bullets;
  if (record["boldLabels"] === true) section.boldLabels = true;
  const subsections = parseSubsections(
    record["subsections"],
    `${path}.subsections`,
  );
  if (subsections.length > 0) section.subsections = subsections;
  if (!sectionHasBody(section)) {
    throw new Error(`${path} must have paragraphs, bullets, or subsections`);
  }
  return section;
}

const CTA_KEYS = ["heading", "body", "calculatorHref"];

function parseCta(raw: unknown, path: string): ServiceDetailCta {
  const record = assertJsonRecord(raw, path);
  for (const key of Object.keys(record)) {
    if (!CTA_KEYS.includes(key)) {
      throw new Error(`${path}.${key} is not rendered; remove it`);
    }
  }
  assertNonEmptyString(record["heading"], `${path}.heading`);
  assertNonEmptyString(record["body"], `${path}.body`);
  assertNonEmptyString(record["calculatorHref"], `${path}.calculatorHref`);
  return {
    heading: record["heading"],
    body: record["body"],
    calculatorHref: record["calculatorHref"],
  };
}

const REMOVED_KEYS = [
  "storyImageSrc",
  "storyImageAlt",
  "storyCompare",
  "zigzag",
  "stairsReveal",
];

function assertNoRemovedKeys(
  record: Record<string, unknown>,
  label: string,
): void {
  for (const key of REMOVED_KEYS) {
    if (key in record) {
      throw new Error(
        `${label}.${key} is no longer read; describe it in bands`,
      );
    }
  }
}

function assertSlugMatches(
  record: Record<string, unknown>,
  slug: ServiceDetailSlug,
  label: string,
): void {
  const fileSlug = record["slug"];
  assertNonEmptyString(fileSlug, `${label}.slug`);
  if (fileSlug !== slug) {
    throw new Error(`${label}.slug must be "${slug}", got "${fileSlug}"`);
  }
}

function parseServiceDetailSections(
  record: Record<string, unknown>,
  label: string,
): ServiceDetailSection[] {
  if (!Array.isArray(record["sections"])) {
    throw new Error(`${label}.sections must be an array`);
  }
  const sections = record["sections"].map((entry, index) =>
    parseSection(entry, `${label}.sections[${String(index)}]`),
  );
  if (sections.length === 0) {
    throw new Error(`${label}.sections must not be empty`);
  }
  return sections;
}

function buildServiceDetailBase(
  record: Record<string, unknown>,
  slug: ServiceDetailSlug,
  label: string,
  resolveReveal: (ref: string) => ServiceDetailReveal,
): ServiceDetailPageData {
  assertSlugMatches(record, slug, label);
  const chrome = assertJsonRecord(record["chrome"], `${label}.chrome`);
  assertNonEmptyString(chrome["eyebrow"], `${label}.chrome.eyebrow`);
  assertNonEmptyString(chrome["title"], `${label}.chrome.title`);
  const introRaw = assertJsonRecord(record["intro"], `${label}.intro`);
  const introParagraphs = parseStringArray(
    introRaw["paragraphs"],
    `${label}.intro.paragraphs`,
  );
  if (introParagraphs.length === 0) {
    throw new Error(`${label}.intro.paragraphs must not be empty`);
  }
  const statement = parseIntroStatement(introRaw, label);
  const sections = parseServiceDetailSections(record, label);
  assertNoRemovedKeys(record, label);
  const bands = parseServiceDetailBands(
    record["bands"],
    `${label}.bands`,
    sections.length,
    resolveReveal,
  );
  const devNote = record["devNote"];
  if (devNote !== undefined) {
    assertNonEmptyString(devNote, `${label}.devNote`);
  }
  return {
    slug,
    chrome: { eyebrow: chrome["eyebrow"], title: chrome["title"] },
    intro: {
      paragraphs: introParagraphs,
      ...(statement ? { statement } : {}),
    },
    sections,
    cta: parseCta(record["cta"], `${label}.cta`),
    bands,
    ...(devNote === undefined ? {} : { devNote }),
  };
}

/**
 * Parses one service detail JSON file.
 *
 * @param raw - Parsed JSON from `content/services/<slug>.json`.
 * @param slug - Route slug (must match file).
 * @param resolveReveal - Turns a band's `revealRef` into a parsed reveal.
 * @returns Parsed service detail view model.
 * @throws {Error} When JSON shape or slug do not match expectations.
 */
export function parseServiceDetailData(
  raw: unknown,
  slug: ServiceDetailSlug,
  resolveReveal: (ref: string) => ServiceDetailReveal,
): ServiceDetailPageData {
  const label = `services/${slug}.json`;
  const record = assertJsonRecord(raw, label);
  return buildServiceDetailBase(record, slug, label, resolveReveal);
}
