/**
 * @file validates home-related Data JSON before mapping.
 */

import { parseCatalogItem } from "../shared/parseCatalogItem";
import { assertNonEmptyString } from "../site/assertContentStrings";

type TrustData = {
  sectionLabel: string;
  points: { title: string; text: string }[];
};

type ProjectsData = {
  sectionLabel: string;
  title: string;
  emptyMessage: string;
  items: ReturnType<typeof parseCatalogItem>[];
};

type TestimonialsData = {
  sectionLabel: string;
  title: string;
  items: { quote: string; source: string }[];
};

type HomeData = {
  hero: {
    label: string;
    titleLead: string;
    titleItalic: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    chip: string;
    photoSrc: string;
    photoAlt: string;
  };
  process: {
    label: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
    moreHref: string;
    moreLabel: string;
    steps: { title: string; text: string }[];
  };
  finalCta: {
    label: string;
    title: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses trust-points.json after a shape check.
 *
 * @param raw - Parsed trust-points.json.
 * @returns Trust strip data.
 */
export function parseTrustData(raw: unknown): TrustData {
  assertRecord(raw, "trust-points.json");
  return raw as TrustData;
}

/**
 * Parses projects.json after a shape check.
 *
 * @param raw - Parsed projects.json.
 * @returns Project gallery data.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parseProjectsData(raw: unknown): ProjectsData {
  assertRecord(raw, "projects.json");
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["sectionLabel"], "projects.json sectionLabel");
  assertNonEmptyString(record["title"], "projects.json title");
  assertNonEmptyString(record["emptyMessage"], "projects.json emptyMessage");
  if (!Array.isArray(record["items"])) {
    throw new Error("projects.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseCatalogItem(entry, `projects.json items[${String(index)}]`),
  );
  return {
    sectionLabel: record["sectionLabel"],
    title: record["title"],
    emptyMessage: record["emptyMessage"],
    items,
  };
}

/**
 * Parses testimonials.json after a shape check.
 *
 * @param raw - Parsed testimonials.json.
 * @returns Testimonials data.
 */
export function parseTestimonialsData(raw: unknown): TestimonialsData {
  assertRecord(raw, "testimonials.json");
  return raw as TestimonialsData;
}

/**
 * Parses home-hero.json after a shape check.
 *
 * @param raw - Parsed home-hero.json.
 * @returns Home page copy.
 */
export function parseHomeData(raw: unknown): HomeData {
  assertRecord(raw, "home-hero.json");
  return raw as HomeData;
}
