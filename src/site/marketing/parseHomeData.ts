/**
 * @file validates home-related Data JSON before mapping.
 */

import { assertNonEmptyString } from "./assertContentStrings";

type TrustData = {
  sectionLabel: string;
  points: { title: string; text: string }[];
};

type CatalogItem = {
  id: string;
  href: string;
  title: string;
  summary: string;
  photoSrc: string;
  photoAlt: string;
  tall?: boolean;
};

type ServicesData = {
  sectionLabel: string;
  title: string;
  lead: string;
  items: CatalogItem[];
};

type ProjectsData = {
  sectionLabel: string;
  title: string;
  emptyMessage: string;
  items: CatalogItem[];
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
 * Parses services.json after a shape check.
 *
 * @param raw - Parsed services.json.
 * @returns Services grid data.
 */
function parseCatalogItem(raw: unknown, path: string): CatalogItem {
  assertRecord(raw, path);
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["id"], `${path}.id`);
  assertNonEmptyString(record["href"], `${path}.href`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["summary"], `${path}.summary`);
  assertNonEmptyString(record["photoSrc"], `${path}.photoSrc`);
  assertNonEmptyString(record["photoAlt"], `${path}.photoAlt`);
  const item: CatalogItem = {
    id: record["id"],
    href: record["href"],
    title: record["title"],
    summary: record["summary"],
    photoSrc: record["photoSrc"],
    photoAlt: record["photoAlt"],
  };
  if (record["tall"] !== undefined && typeof record["tall"] !== "boolean") {
    throw new Error(`${path}.tall must be a boolean when present`);
  }
  if (record["tall"] === true) {
    item.tall = true;
  }
  return item;
}

/**
 * Parses services.json after required-field checks.
 *
 * @param raw - Parsed services.json.
 * @returns Services section label, title, lead, and catalog items.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parseServicesData(raw: unknown): ServicesData {
  assertRecord(raw, "services.json");
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["sectionLabel"], "services.json sectionLabel");
  assertNonEmptyString(record["title"], "services.json title");
  assertNonEmptyString(record["lead"], "services.json lead");
  if (!Array.isArray(record["items"])) {
    throw new Error("services.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseCatalogItem(entry, `services.json items[${String(index)}]`),
  );
  return {
    sectionLabel: record["sectionLabel"],
    title: record["title"],
    lead: record["lead"],
    items,
  };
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
