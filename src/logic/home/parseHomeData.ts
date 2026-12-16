/**
 * @file validates home-related Data JSON before mapping.
 */

import {
  PROCESS_STEP_ICONS,
  type HomePageViewModel,
  type ProcessStepIcon,
} from "../../contracts/home/homePage";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { parseCatalogItem } from "../shared/parseCatalogItem";
import { readRequiredStrings } from "../site/assertContentStrings";

type TrustData = {
  sectionLabel: string;
  points: { title: string; lines: [string, string] }[];
};

type ProjectsData = {
  sectionLabel: string;
  title: string;
  emptyMessage: string;
  previousLabel: string;
  nextLabel: string;
  items: ReturnType<typeof parseCatalogItem>[];
};

type TestimonialsData = {
  sectionLabel: string;
  items: { quote: string; source: string; sample: boolean }[];
};

type HomeData = {
  hero: Omit<HomePageViewModel["hero"], "id">;
  process: Omit<
    HomePageViewModel["process"],
    "id" | "steps" | "moreHref" | "moreLabel"
  > & {
    moreHref: string;
    moreLabel: string;
    stepLabel: string;
    steps: { title: string; text: string; icon: ProcessStepIcon }[];
  };
  finalCta: Omit<HomePageViewModel["finalCta"], "id">;
};

const CTA_FIELDS = [
  "label",
  "title",
  "titleItalic",
  "primaryLabel",
  "primaryHref",
  "secondaryLabel",
  "secondaryHref",
] as const;

const HERO_FIELDS = [
  "label",
  "titleLead",
  "titleSecond",
  "titleItalic",
  "text",
  "primaryLabel",
  "primaryHref",
  "secondaryLabel",
  "secondaryHref",
  "chip",
  "photoSrc",
  "photoAlt",
] as const;

const PROCESS_FIELDS = [
  "label",
  "title",
  "text",
  "photoSrc",
  "photoAlt",
  "moreHref",
  "moreLabel",
  "stepLabel",
] as const;

function parseTitleTextPoint(
  raw: unknown,
  path: string,
): { title: string; text: string } {
  return readRequiredStrings(assertJsonRecord(raw, path), path, [
    "title",
    "text",
  ] as const);
}

function parseProcessStep(
  raw: unknown,
  path: string,
): { title: string; text: string; icon: ProcessStepIcon } {
  const point = parseTitleTextPoint(raw, path);
  const icon = assertJsonRecord(raw, path)["icon"];
  const allowed: readonly unknown[] = PROCESS_STEP_ICONS;
  if (!allowed.includes(icon)) {
    throw new Error(
      `${path}.icon must be one of ${PROCESS_STEP_ICONS.join(", ")}, found ${JSON.stringify(icon)}`,
    );
  }
  return { ...point, icon: icon as ProcessStepIcon };
}

function parseTrustPoint(
  raw: unknown,
  path: string,
): { title: string; lines: [string, string] } {
  const record = assertJsonRecord(raw, path);
  const { title } = readRequiredStrings(record, path, ["title"] as const);
  const lines = record["lines"];
  if (
    !Array.isArray(lines) ||
    lines.length !== 2 ||
    !lines.every((line) => typeof line === "string" && line.trim() !== "")
  ) {
    throw new Error(`${path}.lines must be exactly 2 non-empty strings`);
  }
  return { title, lines: [String(lines[0]), String(lines[1])] };
}

function parseReview(
  raw: unknown,
  path: string,
): { quote: string; source: string; sample: boolean } {
  const record = assertJsonRecord(raw, path);
  const strings = readRequiredStrings(record, path, [
    "quote",
    "source",
  ] as const);
  const sample = record["sample"];
  if (typeof sample !== "boolean") {
    throw new Error(`${path}.sample must be a boolean`);
  }
  return { ...strings, sample };
}

/**
 * Parses trust-points.json after a shape check.
 *
 * @param raw - Parsed trust-points.json.
 * @returns Trust strip data.
 * @throws {Error} When required fields are invalid.
 */
export function parseTrustData(raw: unknown): TrustData {
  const record = assertJsonRecord(raw, "trust-points.json");
  const { sectionLabel } = readRequiredStrings(record, "trust-points.json", [
    "sectionLabel",
  ] as const);
  if (!Array.isArray(record["points"])) {
    throw new Error("trust-points.json points must be an array");
  }
  const points = record["points"].map((entry, index) =>
    parseTrustPoint(entry, `trust-points.json points[${String(index)}]`),
  );
  return { sectionLabel, points };
}

/**
 * Parses projects.json after a shape check.
 *
 * @param raw - Parsed projects.json.
 * @returns Project gallery data.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parseProjectsData(raw: unknown): ProjectsData {
  const record = assertJsonRecord(raw, "projects.json");
  const strings = readRequiredStrings(record, "projects.json", [
    "sectionLabel",
    "title",
    "emptyMessage",
    "previousLabel",
    "nextLabel",
  ] as const);
  if (!Array.isArray(record["items"])) {
    throw new Error("projects.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseCatalogItem(entry, `projects.json items[${String(index)}]`),
  );
  return { ...strings, items };
}

/**
 * Parses testimonials.json after a shape check.
 *
 * @param raw - Parsed testimonials.json.
 * @returns Testimonials data.
 * @throws {Error} When required fields are invalid.
 */
export function parseTestimonialsData(raw: unknown): TestimonialsData {
  const record = assertJsonRecord(raw, "testimonials.json");
  const strings = readRequiredStrings(record, "testimonials.json", [
    "sectionLabel",
  ] as const);
  if (!Array.isArray(record["items"])) {
    throw new Error("testimonials.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseReview(entry, `testimonials.json items[${String(index)}]`),
  );
  return { ...strings, items };
}

function parseCtaBlock(raw: unknown, path: string): HomeData["finalCta"] {
  return readRequiredStrings(assertJsonRecord(raw, path), path, CTA_FIELDS);
}

function parseHero(raw: unknown, path: string): HomeData["hero"] {
  return readRequiredStrings(assertJsonRecord(raw, path), path, HERO_FIELDS);
}

function parseProcess(raw: unknown, path: string): HomeData["process"] {
  const record = assertJsonRecord(raw, path);
  const strings = readRequiredStrings(record, path, PROCESS_FIELDS);
  if (!Array.isArray(record["steps"])) {
    throw new Error(`${path}.steps must be an array`);
  }
  const steps = record["steps"].map((entry, index) =>
    parseProcessStep(entry, `${path}.steps[${String(index)}]`),
  );
  return { ...strings, steps };
}

/**
 * Parses home-hero.json after a shape check.
 *
 * @param raw - Parsed home-hero.json.
 * @returns Home page copy.
 * @throws {Error} When required nested fields are invalid.
 */
export function parseHomeData(raw: unknown): HomeData {
  const record = assertJsonRecord(raw, "home-hero.json");
  return {
    hero: parseHero(record["hero"], "home-hero.json hero"),
    process: parseProcess(record["process"], "home-hero.json process"),
    finalCta: parseCtaBlock(record["finalCta"], "home-hero.json finalCta"),
  };
}
