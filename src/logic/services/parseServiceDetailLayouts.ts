/**
 * @file zigzag story layout parsing for service detail JSON.
 */

import type {
  ServiceDetailPageViewModel,
  ServiceDetailZigzagLayout,
} from "../../contracts/services/serviceDetailPage";
import { assertNonEmptyString } from "../site/assertContentStrings";

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parseSplitIndex(
  raw: unknown,
  path: string,
  sectionCount: number,
): number {
  if (typeof raw !== "number" || !Number.isInteger(raw)) {
    throw new Error(`${path} must be an integer`);
  }
  if (raw < 0 || raw >= sectionCount - 1) {
    throw new Error(
      `${path} must be between 0 and ${String(sectionCount - 2)}`,
    );
  }
  return raw;
}

function parseZigzag(
  raw: unknown,
  path: string,
  sectionCount: number,
): ServiceDetailZigzagLayout | undefined {
  if (raw === undefined) return undefined;
  assertRecord(raw, path);
  const record = raw as Record<string, unknown>;
  const splitAfterSectionIndex = parseSplitIndex(
    record["splitAfterSectionIndex"],
    `${path}.splitAfterSectionIndex`,
    sectionCount,
  );
  assertNonEmptyString(
    record["secondStoryImageSrc"],
    `${path}.secondStoryImageSrc`,
  );
  assertNonEmptyString(
    record["secondStoryImageAlt"],
    `${path}.secondStoryImageAlt`,
  );
  const wideSecondBandImage = record["wideSecondBandImage"];
  const zigzag: ServiceDetailZigzagLayout = {
    splitAfterSectionIndex,
    secondStoryImageSrc: record["secondStoryImageSrc"],
    secondStoryImageAlt: record["secondStoryImageAlt"],
  };
  if (wideSecondBandImage === true) {
    zigzag.wideSecondBandImage = true;
  } else if (wideSecondBandImage !== undefined) {
    throw new Error(`${path}.wideSecondBandImage must be true when set`);
  }
  const stackedSrc = record["firstBandStackedImageSrc"];
  const stackedAlt = record["firstBandStackedImageAlt"];
  const hasStackedSrc = stackedSrc !== undefined;
  const hasStackedAlt = stackedAlt !== undefined;
  if (hasStackedSrc !== hasStackedAlt) {
    throw new Error(
      `${path} must set both firstBandStackedImageSrc and firstBandStackedImageAlt, or omit both`,
    );
  }
  if (hasStackedSrc) {
    assertNonEmptyString(stackedSrc, `${path}.firstBandStackedImageSrc`);
    assertNonEmptyString(stackedAlt, `${path}.firstBandStackedImageAlt`);
    zigzag.firstBandStackedImageSrc = stackedSrc;
    zigzag.firstBandStackedImageAlt = stackedAlt;
  }
  return zigzag;
}

/**
 * Parses optional zigzag story column manifest.
 *
 * @param record - Service detail JSON root object.
 * @param label - Path label for errors.
 * @param base - Parsed base view model (sections required for split index).
 * @returns View model with zigzag attached when present.
 * @throws {Error} When zigzag is set without base story images or manifest fields are invalid.
 */
export function attachServiceDetailStoryLayouts(
  record: Record<string, unknown>,
  label: string,
  base: ServiceDetailPageViewModel,
): ServiceDetailPageViewModel {
  const zigzag = parseZigzag(
    record["zigzag"],
    `${label}.zigzag`,
    base.sections.length,
  );
  if (zigzag !== undefined && base.storyImageSrc === undefined) {
    throw new Error(`${label} zigzag requires storyImageSrc and storyImageAlt`);
  }
  if (zigzag !== undefined) {
    return { ...base, zigzag };
  }
  return base;
}
