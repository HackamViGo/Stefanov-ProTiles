/**
 * @file scroll-reveal manifest parsing for service detail visuals.
 */

import type {
  ServiceDetailReveal,
  ServiceDetailRevealLayer,
  ServiceDetailRevealWideRun,
} from "../../contracts/services/serviceDetailBands";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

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

function parseLayerAlt(raw: unknown, path: string): string {
  if (typeof raw !== "string") {
    throw new Error(`${path} must be a string`);
  }
  return raw;
}

function parseLayer(raw: unknown, path: string): ServiceDetailRevealLayer {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["src"], `${path}.src`);
  return {
    src: record["src"],
    alt: parseLayerAlt(record["alt"], `${path}.alt`),
    x: parseNonNegativeInt(record["x"], `${path}.x`),
    y: parsePositiveInt(record["y"], `${path}.y`),
    width: parsePositiveInt(record["width"], `${path}.width`),
    height: parsePositiveInt(record["height"], `${path}.height`),
  };
}

function parseLayers(raw: unknown, path: string): ServiceDetailRevealLayer[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`${path} must be a non-empty array`);
  }
  return raw.map((entry, index) =>
    parseLayer(entry, `${path}[${String(index)}]`),
  );
}

function parseScrollScreens(raw: unknown, path: string): number {
  const value = parsePositiveInt(raw, path);
  if (value < 2 || value > 4) {
    throw new Error(`${path} must be from 2 to 4`);
  }
  return value;
}

function parsePositiveNumber(raw: unknown, path: string): number {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
    throw new Error(`${path} must be a positive number`);
  }
  return raw;
}

function parseCropHeight(
  raw: unknown,
  path: string,
  frameHeight: number,
): number {
  const value = parsePositiveInt(raw, path);
  if (value > frameHeight) {
    throw new Error(
      `${path} must be at most frameHeight ${String(frameHeight)}, found ${String(value)}`,
    );
  }
  return value;
}

function parseWideRun(raw: unknown, path: string): ServiceDetailRevealWideRun {
  const record = assertJsonRecord(raw, path);
  return {
    startTop: parsePositiveNumber(record["startTop"], `${path}.startTop`),
    endBottom: parsePositiveNumber(record["endBottom"], `${path}.endBottom`),
    minPx: parsePositiveNumber(record["minPx"], `${path}.minPx`),
  };
}

/**
 * Parses a scroll-reveal manifest.
 *
 * @param raw - Parsed manifest JSON.
 * @param path - Error label prefix.
 * @returns Parsed reveal.
 * @throws {Error} When a field is missing or out of range.
 */
export function parseServiceDetailReveal(
  raw: unknown,
  path: string,
): ServiceDetailReveal {
  const record = assertJsonRecord(raw, path);
  assertNonEmptyString(record["baseSrc"], `${path}.baseSrc`);
  assertNonEmptyString(record["baseAlt"], `${path}.baseAlt`);
  assertNonEmptyString(record["finalSrc"], `${path}.finalSrc`);
  assertNonEmptyString(record["finalAlt"], `${path}.finalAlt`);
  const reveal: ServiceDetailReveal = {
    frameWidth: parsePositiveInt(record["frameWidth"], `${path}.frameWidth`),
    frameHeight: parsePositiveInt(record["frameHeight"], `${path}.frameHeight`),
    scrollScreens: parseScrollScreens(
      record["scrollScreens"],
      `${path}.scrollScreens`,
    ),
    baseSrc: record["baseSrc"],
    baseAlt: record["baseAlt"],
    finalSrc: record["finalSrc"],
    finalAlt: record["finalAlt"],
    layers: parseLayers(record["layers"], `${path}.layers`),
  };
  if (record["cropHeight"] !== undefined) {
    reveal.cropHeight = parseCropHeight(
      record["cropHeight"],
      `${path}.cropHeight`,
      reveal.frameHeight,
    );
  }
  if (record["wideRun"] !== undefined) {
    reveal.wideRun = parseWideRun(record["wideRun"], `${path}.wideRun`);
  }
  if (record["phoneAutoplaySeconds"] !== undefined) {
    reveal.phoneAutoplaySeconds = parsePositiveNumber(
      record["phoneAutoplaySeconds"],
      `${path}.phoneAutoplaySeconds`,
    );
  }
  return reveal;
}
