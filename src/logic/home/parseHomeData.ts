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

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

function parseTitleTextPoint(
  raw: unknown,
  path: string,
): { title: string; text: string } {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["text"], `${path}.text`);
  return { title: record["title"], text: record["text"] };
}

function parseQuoteSource(
  raw: unknown,
  path: string,
): { quote: string; source: string } {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["quote"], `${path}.quote`);
  assertNonEmptyString(record["source"], `${path}.source`);
  return { quote: record["quote"], source: record["source"] };
}

/**
 * Parses trust-points.json after a shape check.
 *
 * @param raw - Parsed trust-points.json.
 * @returns Trust strip data.
 * @throws {Error} When required fields are invalid.
 */
export function parseTrustData(raw: unknown): TrustData {
  const record = assertRecord(raw, "trust-points.json");
  assertNonEmptyString(
    record["sectionLabel"],
    "trust-points.json sectionLabel",
  );
  if (!Array.isArray(record["points"])) {
    throw new Error("trust-points.json points must be an array");
  }
  const points = record["points"].map((entry, index) =>
    parseTitleTextPoint(entry, `trust-points.json points[${String(index)}]`),
  );
  return { sectionLabel: record["sectionLabel"], points };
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
 * @throws {Error} When required fields are invalid.
 */
export function parseTestimonialsData(raw: unknown): TestimonialsData {
  const record = assertRecord(raw, "testimonials.json");
  assertNonEmptyString(
    record["sectionLabel"],
    "testimonials.json sectionLabel",
  );
  assertNonEmptyString(record["title"], "testimonials.json title");
  if (!Array.isArray(record["items"])) {
    throw new Error("testimonials.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseQuoteSource(entry, `testimonials.json items[${String(index)}]`),
  );
  return {
    sectionLabel: record["sectionLabel"],
    title: record["title"],
    items,
  };
}

function parseCtaBlock(
  raw: unknown,
  path: string,
): {
  label: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
} {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["label"], `${path}.label`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["text"], `${path}.text`);
  assertNonEmptyString(record["primaryLabel"], `${path}.primaryLabel`);
  assertNonEmptyString(record["primaryHref"], `${path}.primaryHref`);
  assertNonEmptyString(record["secondaryLabel"], `${path}.secondaryLabel`);
  assertNonEmptyString(record["secondaryHref"], `${path}.secondaryHref`);
  return {
    label: record["label"],
    title: record["title"],
    text: record["text"],
    primaryLabel: record["primaryLabel"],
    primaryHref: record["primaryHref"],
    secondaryLabel: record["secondaryLabel"],
    secondaryHref: record["secondaryHref"],
  };
}

function parseHero(raw: unknown, path: string): HomeData["hero"] {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["label"], `${path}.label`);
  assertNonEmptyString(record["titleLead"], `${path}.titleLead`);
  assertNonEmptyString(record["titleItalic"], `${path}.titleItalic`);
  assertNonEmptyString(record["text"], `${path}.text`);
  assertNonEmptyString(record["primaryLabel"], `${path}.primaryLabel`);
  assertNonEmptyString(record["primaryHref"], `${path}.primaryHref`);
  assertNonEmptyString(record["secondaryLabel"], `${path}.secondaryLabel`);
  assertNonEmptyString(record["secondaryHref"], `${path}.secondaryHref`);
  assertNonEmptyString(record["chip"], `${path}.chip`);
  assertNonEmptyString(record["photoSrc"], `${path}.photoSrc`);
  assertNonEmptyString(record["photoAlt"], `${path}.photoAlt`);
  return {
    label: record["label"],
    titleLead: record["titleLead"],
    titleItalic: record["titleItalic"],
    text: record["text"],
    primaryLabel: record["primaryLabel"],
    primaryHref: record["primaryHref"],
    secondaryLabel: record["secondaryLabel"],
    secondaryHref: record["secondaryHref"],
    chip: record["chip"],
    photoSrc: record["photoSrc"],
    photoAlt: record["photoAlt"],
  };
}

function parseProcess(raw: unknown, path: string): HomeData["process"] {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["label"], `${path}.label`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["text"], `${path}.text`);
  assertNonEmptyString(record["photoSrc"], `${path}.photoSrc`);
  assertNonEmptyString(record["photoAlt"], `${path}.photoAlt`);
  assertNonEmptyString(record["moreHref"], `${path}.moreHref`);
  assertNonEmptyString(record["moreLabel"], `${path}.moreLabel`);
  if (!Array.isArray(record["steps"])) {
    throw new Error(`${path}.steps must be an array`);
  }
  const steps = record["steps"].map((entry, index) =>
    parseTitleTextPoint(entry, `${path}.steps[${String(index)}]`),
  );
  return {
    label: record["label"],
    title: record["title"],
    text: record["text"],
    photoSrc: record["photoSrc"],
    photoAlt: record["photoAlt"],
    moreHref: record["moreHref"],
    moreLabel: record["moreLabel"],
    steps,
  };
}

/**
 * Parses home-hero.json after a shape check.
 *
 * @param raw - Parsed home-hero.json.
 * @returns Home page copy.
 * @throws {Error} When required nested fields are invalid.
 */
export function parseHomeData(raw: unknown): HomeData {
  const record = assertRecord(raw, "home-hero.json");
  return {
    hero: parseHero(record["hero"], "home-hero.json hero"),
    process: parseProcess(record["process"], "home-hero.json process"),
    finalCta: parseCtaBlock(record["finalCta"], "home-hero.json finalCta"),
  };
}
