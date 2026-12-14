/**
 * @file stairs scroll-reveal block parsing for service detail JSON.
 */

import type {
  ServiceDetailReveal,
  ServiceDetailRevealStep,
} from "../../contracts/services/serviceDetailBands";
import type { ServiceDetailSlug } from "../../contracts/services/serviceDetailPage";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

const STAIRS_REVEAL_STEP_COUNT = 7;

function parsePositiveInt(raw: unknown, path: string): number {
  if (typeof raw !== "number" || !Number.isInteger(raw) || raw <= 0) {
    throw new Error(`${path} must be a positive integer`);
  }
  return raw;
}

function parseNonNegativeInt(raw: unknown, path: string): number {
  if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 0) {
    throw new Error(`${path} must be a non-negative integer`);
  }
  return raw;
}

function parseStepAlt(raw: unknown, path: string): string {
  if (typeof raw !== "string") {
    throw new Error(`${path} must be a string`);
  }
  return raw;
}

function parseStairsRevealStep(
  raw: unknown,
  path: string,
  index: number,
): ServiceDetailRevealStep {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["src"], `${path}.src`);
  const expectedSuffix = `step-${String(index + 1)}.avif`;
  if (!record["src"].endsWith(`/${expectedSuffix}`)) {
    throw new Error(
      `${path}.src must end with "/${expectedSuffix}", got "${record["src"]}"`,
    );
  }
  const alt = parseStepAlt(record["alt"], `${path}.alt`);
  return {
    src: record["src"],
    alt,
    x: parseNonNegativeInt(record["x"], `${path}.x`),
    y: parsePositiveInt(record["y"], `${path}.y`),
    width: parsePositiveInt(record["width"], `${path}.width`),
    height: parsePositiveInt(record["height"], `${path}.height`),
  };
}

/**
 * Parses optional stairs scroll-reveal content.
 *
 * @param raw - `stairsReveal` field from JSON when present.
 * @param path - Error label prefix.
 * @param slug - Route slug (only `stairs` may define the block).
 * @returns Parsed reveal block, or `undefined` when omitted.
 * @throws {Error} When shape, slug, or step filenames are invalid.
 */
export function parseOptionalStairsReveal(
  raw: unknown,
  path: string,
  slug: ServiceDetailSlug,
): ServiceDetailReveal | undefined {
  if (raw === undefined) return undefined;
  if (slug !== "stairs") {
    throw new Error(`${path} is only allowed on services/stairs.json`);
  }
  const record = assertJsonRecord(raw, path);
  const frameWidth = parsePositiveInt(
    record["frameWidth"],
    `${path}.frameWidth`,
  );
  const frameHeight = parsePositiveInt(
    record["frameHeight"],
    `${path}.frameHeight`,
  );
  const scrollScreens = parsePositiveInt(
    record["scrollScreens"],
    `${path}.scrollScreens`,
  );
  if (scrollScreens < 2 || scrollScreens > 4) {
    throw new Error(`${path}.scrollScreens must be from 2 to 4`);
  }
  assertNonEmptyString(record["baseSrc"], `${path}.baseSrc`);
  assertNonEmptyString(record["baseAlt"], `${path}.baseAlt`);
  assertNonEmptyString(record["finalSrc"], `${path}.finalSrc`);
  assertNonEmptyString(record["finalAlt"], `${path}.finalAlt`);
  if (!Array.isArray(record["steps"])) {
    throw new Error(`${path}.steps must be an array`);
  }
  if (record["steps"].length !== STAIRS_REVEAL_STEP_COUNT) {
    throw new Error(
      `${path}.steps must contain exactly ${String(STAIRS_REVEAL_STEP_COUNT)} entries`,
    );
  }
  const steps = record["steps"].map((entry, index) =>
    parseStairsRevealStep(entry, `${path}.steps[${String(index)}]`, index),
  );
  return {
    frameWidth,
    frameHeight,
    scrollScreens,
    baseSrc: record["baseSrc"],
    baseAlt: record["baseAlt"],
    finalSrc: record["finalSrc"],
    finalAlt: record["finalAlt"],
    steps,
  };
}
