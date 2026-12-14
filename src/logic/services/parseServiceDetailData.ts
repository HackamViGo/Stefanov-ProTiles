/**
 * @file validates `content/services/<slug>.json` for detail pages.
 */

import type {
  ServiceDetailCta,
  ServiceDetailPageViewModel,
  ServiceDetailSection,
  ServiceDetailSlug,
  ServiceDetailStoryCompare,
  ServiceDetailSubsection,
} from "../../contracts/services/serviceDetailPage";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { attachServiceDetailStoryLayouts } from "./parseServiceDetailLayouts";
import { parseOptionalStairsReveal } from "./parseServiceDetailStairsReveal";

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

function parseCta(raw: unknown, path: string): ServiceDetailCta {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["heading"], `${path}.heading`);
  assertNonEmptyString(record["body"], `${path}.body`);
  assertNonEmptyString(record["calculatorHref"], `${path}.calculatorHref`);
  assertNonEmptyString(record["calculatorLabel"], `${path}.calculatorLabel`);
  const cta: ServiceDetailCta = {
    heading: record["heading"],
    body: record["body"],
    calculatorHref: record["calculatorHref"],
    calculatorLabel: record["calculatorLabel"],
  };
  if (record["note"] !== undefined) {
    assertNonEmptyString(record["note"], `${path}.note`);
    cta.note = record["note"];
  }
  if (record["contactsHref"] !== undefined) {
    assertNonEmptyString(record["contactsHref"], `${path}.contactsHref`);
    assertNonEmptyString(record["contactsLabel"], `${path}.contactsLabel`);
    cta.contactsHref = record["contactsHref"];
    cta.contactsLabel = record["contactsLabel"];
  }
  if (record["projectsHref"] !== undefined) {
    assertNonEmptyString(record["projectsHref"], `${path}.projectsHref`);
    assertNonEmptyString(record["projectsLabel"], `${path}.projectsLabel`);
    cta.projectsHref = record["projectsHref"];
    cta.projectsLabel = record["projectsLabel"];
  }
  return cta;
}

type StoryVisualFields = Pick<
  ServiceDetailPageViewModel,
  "storyImageSrc" | "storyImageAlt" | "storyCompare"
>;

function parseOptionalStoryCompare(
  raw: unknown,
  path: string,
): ServiceDetailStoryCompare | undefined {
  if (raw === undefined) return undefined;
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["beforeSrc"], `${path}.beforeSrc`);
  assertNonEmptyString(record["beforeAlt"], `${path}.beforeAlt`);
  assertNonEmptyString(record["afterSrc"], `${path}.afterSrc`);
  assertNonEmptyString(record["afterAlt"], `${path}.afterAlt`);
  assertNonEmptyString(record["sliderLabel"], `${path}.sliderLabel`);
  return {
    beforeSrc: record["beforeSrc"],
    beforeAlt: record["beforeAlt"],
    afterSrc: record["afterSrc"],
    afterAlt: record["afterAlt"],
    sliderLabel: record["sliderLabel"],
  };
}

function parseOptionalStoryImages(
  record: Record<string, unknown>,
  label: string,
): StoryVisualFields {
  const storyImageSrc = record["storyImageSrc"];
  const storyImageAlt = record["storyImageAlt"];
  const hasSrc = storyImageSrc !== undefined;
  const hasAlt = storyImageAlt !== undefined;
  if (hasSrc !== hasAlt) {
    throw new Error(
      `${label} must set both storyImageSrc and storyImageAlt, or omit both`,
    );
  }
  const storyCompare = parseOptionalStoryCompare(
    record["storyCompare"],
    `${label}.storyCompare`,
  );
  if (hasSrc && storyCompare !== undefined) {
    throw new Error(
      `${label} must not set both storyImageSrc/storyImageAlt and storyCompare`,
    );
  }
  if (storyCompare !== undefined) {
    return { storyCompare };
  }
  if (!hasSrc) {
    return {};
  }
  assertNonEmptyString(storyImageSrc, `${label}.storyImageSrc`);
  assertNonEmptyString(storyImageAlt, `${label}.storyImageAlt`);
  return { storyImageSrc, storyImageAlt };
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
): ServiceDetailPageViewModel {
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
  const sections = parseServiceDetailSections(record, label);
  const storyImages = parseOptionalStoryImages(record, label);
  const stairsReveal = parseOptionalStairsReveal(
    record["stairsReveal"],
    `${label}.stairsReveal`,
    slug,
  );
  if (stairsReveal !== undefined && record["zigzag"] !== undefined) {
    throw new Error(
      `${label} must not set both stairsReveal and zigzag layout fields`,
    );
  }
  return {
    slug,
    chrome: { eyebrow: chrome["eyebrow"], title: chrome["title"] },
    intro: { paragraphs: introParagraphs },
    sections,
    cta: parseCta(record["cta"], `${label}.cta`),
    ...storyImages,
    ...(stairsReveal !== undefined ? { stairsReveal } : {}),
  };
}

/**
 * Parses one service detail JSON file.
 *
 * @param raw - Parsed JSON from `content/services/<slug>.json`.
 * @param slug - Route slug (must match file).
 * @returns Parsed service detail view model.
 * @throws {Error} When JSON shape or slug do not match expectations.
 */
export function parseServiceDetailData(
  raw: unknown,
  slug: ServiceDetailSlug,
): ServiceDetailPageViewModel {
  const label = `services/${slug}.json`;
  const record = assertJsonRecord(raw, label);
  const base = buildServiceDetailBase(record, slug, label);
  return attachServiceDetailStoryLayouts(record, label, base);
}
