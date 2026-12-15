/**
 * @file band parsing and validation for service detail JSON.
 */

import {
  BEFORE_INTRO,
  type ServiceDetailBand,
  type ServiceDetailReveal,
  type ServiceDetailVisual,
} from "../../contracts/services/serviceDetailBands";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

type Resolve = (ref: string) => ServiceDetailReveal;

function parseSectionIndexes(raw: unknown, label: string): number[] {
  if (!Array.isArray(raw)) {
    throw new Error(`${label}.sectionIndexes must be an array`);
  }
  raw.forEach((value, i) => {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
      throw new Error(
        `${label}.sectionIndexes[${String(i)}] must be a non-negative integer`,
      );
    }
  });
  return raw as number[];
}

function parsePhoneIndex(
  rec: Record<string, unknown>,
  label: string,
  sectionCount: number,
): number {
  const value = rec["phoneAfterSectionIndex"];
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < BEFORE_INTRO ||
    value >= sectionCount
  ) {
    throw new Error(
      `${label}.phoneAfterSectionIndex must be an integer from ${String(BEFORE_INTRO)} to ${String(sectionCount - 1)}, found ${String(value)}`,
    );
  }
  return value;
}

function parseVisual(
  raw: unknown,
  label: string,
  sectionCount: number,
  resolveReveal: Resolve,
): ServiceDetailVisual {
  const rec = assertJsonRecord(raw, label);
  const phoneAfterSectionIndex = parsePhoneIndex(rec, label, sectionCount);
  const str = (key: string): string => {
    const value = rec[key];
    assertNonEmptyString(value, `${label}.${key}`);
    return value;
  };
  if (rec["kind"] === "image") {
    if (rec["shape"] !== "landscape" && rec["shape"] !== "portrait") {
      throw new Error(
        `${label}.shape must be "landscape" or "portrait", found ${JSON.stringify(rec["shape"])}`,
      );
    }
    const focusX = rec["focusX"];
    if (
      focusX !== undefined &&
      (typeof focusX !== "number" || !(focusX >= 0 && focusX <= 100))
    ) {
      throw new Error(
        `${label}.focusX must be a number from 0 to 100, found ${JSON.stringify(focusX)}`,
      );
    }
    return {
      kind: "image",
      src: str("src"),
      alt: str("alt"),
      shape: rec["shape"],
      ...(focusX === undefined ? {} : { focusX }),
      phoneAfterSectionIndex,
    };
  }
  if (rec["kind"] === "compare") {
    return {
      kind: "compare",
      beforeSrc: str("beforeSrc"),
      beforeAlt: str("beforeAlt"),
      afterSrc: str("afterSrc"),
      afterAlt: str("afterAlt"),
      sliderLabel: str("sliderLabel"),
      phoneAfterSectionIndex,
    };
  }
  if (rec["kind"] === "reveal") {
    return {
      kind: "reveal",
      reveal: resolveReveal(str("revealRef")),
      phoneAfterSectionIndex,
    };
  }
  throw new Error(
    `${label}.kind must be "image", "compare" or "reveal", found ${JSON.stringify(rec["kind"])}`,
  );
}

function parseVisualSide(
  rec: Record<string, unknown>,
  label: string,
  hasSections: boolean,
  hasVisual: boolean,
): "start" | "end" | undefined {
  const side = rec["visualSide"];
  if (hasSections && hasVisual) {
    if (side !== "start" && side !== "end") {
      throw new Error(`${label}.visualSide must be "start" or "end"`);
    }
    return side;
  }
  if (side !== undefined) {
    throw new Error(
      `${label}.visualSide is allowed only on a band with sections and a visual`,
    );
  }
  return undefined;
}

function parseBand(
  raw: unknown,
  label: string,
  sectionCount: number,
  resolveReveal: Resolve,
): ServiceDetailBand {
  const rec = assertJsonRecord(raw, label);
  const sectionIndexes = parseSectionIndexes(rec["sectionIndexes"], label);
  if (sectionIndexes.length === 0 && rec["visual"] === undefined) {
    throw new Error(`${label} has no sections and no visual`);
  }
  const visual =
    rec["visual"] === undefined
      ? undefined
      : parseVisual(
          rec["visual"],
          `${label}.visual`,
          sectionCount,
          resolveReveal,
        );
  const visualSide = parseVisualSide(
    rec,
    label,
    sectionIndexes.length > 0,
    visual !== undefined,
  );
  return {
    sectionIndexes,
    ...(visual === undefined ? {} : { visual }),
    ...(visualSide === undefined ? {} : { visualSide }),
  };
}

function assertSectionCoverage(
  bands: ServiceDetailBand[],
  path: string,
  sectionCount: number,
): void {
  let expected = 0;
  bands.forEach((band, bandIndex) => {
    for (const index of band.sectionIndexes) {
      if (index < expected) {
        throw new Error(
          `${path}[${String(bandIndex)}] lists section ${String(index)} twice or out of order`,
        );
      }
      if (index > expected || index >= sectionCount) {
        throw new Error(
          `${path}[${String(bandIndex)}] lists section ${String(index)} where ${String(expected)} was expected (indexes must run 0..${String(sectionCount - 1)} in order)`,
        );
      }
      expected += 1;
    }
  });
  if (expected !== sectionCount) {
    throw new Error(
      `${path} covers ${String(expected)} of ${String(sectionCount)} sections; section ${String(expected)} belongs to no band`,
    );
  }
}

function assertUniquePhonePositions(
  bands: ServiceDetailBand[],
  path: string,
): void {
  const seen = new Map<number, number>();
  bands.forEach((band, bandIndex) => {
    if (band.visual === undefined) return;
    const at = band.visual.phoneAfterSectionIndex;
    const first = seen.get(at);
    if (first !== undefined) {
      throw new Error(
        `${path}[${String(bandIndex)}].visual.phoneAfterSectionIndex ${String(at)} is already used by band ${String(first)}`,
      );
    }
    seen.set(at, bandIndex);
  });
}

/**
 * Parses and validates the `bands` array of a service detail page.
 *
 * @param raw - Raw `bands` JSON value.
 * @param path - Content file path plus field, for error messages.
 * @param sectionCount - Number of sections on the page.
 * @param resolveReveal - Turns a `revealRef` into a parsed reveal.
 * @returns Validated bands.
 * @throws {Error} When a band is malformed, sections are not covered once in order, or visuals collide on a phone position.
 */
export function parseServiceDetailBands(
  raw: unknown,
  path: string,
  sectionCount: number,
  resolveReveal: (ref: string) => ServiceDetailReveal,
): ServiceDetailBand[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`${path} must be a non-empty array`);
  }
  const bands = raw.map((band, i) =>
    parseBand(band, `${path}[${String(i)}]`, sectionCount, resolveReveal),
  );
  assertSectionCoverage(bands, path, sectionCount);
  assertUniquePhonePositions(bands, path);
  return bands;
}
