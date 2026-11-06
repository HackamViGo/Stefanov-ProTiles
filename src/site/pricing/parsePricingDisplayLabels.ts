/**
 * @file validates content/pricing-display-labels.json.
 */

import { assertNonEmptyString } from "../marketing/assertContentStrings";
import type { PricingDisplayLabels } from "./pricingDisplayLabels";
import { PRICING_SECTION_ORDER } from "./pricingTypes";

const UNIT_KEYS = ["m2", "linear_m", "item", "fixed", "percent"] as const;

const CATALOG_KEYS = [
  "prefixFrom",
  "suffixLabor",
  "fromOffer",
  "quotationRequired",
  "complimentaryLabor",
  "includedInPackage",
  "missingPrice",
  "perUnitSeparator",
] as const;

const ESTIMATE_KEYS = [
  "prefixFrom",
  "complimentaryLabor",
  "includedInPackage",
  "inspectionRequired",
  "quotationRequired",
] as const;

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Validates a string map under {@link assertNonEmptyString}.
 *
 * @param raw - Object subtree from pricing-display-labels.json.
 * @param path - JSON path for error messages.
 * @param keys - Required string keys.
 * @returns Map of validated strings.
 */
function parseStringMap(
  raw: unknown,
  path: string,
  keys: readonly string[],
): Record<string, string> {
  assertRecord(raw, path);
  const record = raw;
  const out: Record<string, string> = {};
  for (const key of keys) {
    assertNonEmptyString(record[key], `${path}.${key}`);
    out[key] = record[key];
  }
  return out;
}

/**
 * Parses pricing-display-labels.json after required-field checks.
 * Uses {@link assertNonEmptyString} for every string field.
 *
 * @param raw - Parsed pricing-display-labels.json.
 * @returns Display labels for catalog and estimate formatters.
 */
export function parsePricingDisplayLabels(raw: unknown): PricingDisplayLabels {
  assertRecord(raw, "pricing-display-labels.json");
  const root = raw;

  const units = parseStringMap(
    root["units"],
    "pricing-display-labels.json units",
    UNIT_KEYS,
  );
  const catalog = parseStringMap(
    root["catalog"],
    "pricing-display-labels.json catalog",
    CATALOG_KEYS,
  ) as PricingDisplayLabels["catalog"];
  const estimate = parseStringMap(
    root["estimate"],
    "pricing-display-labels.json estimate",
    ESTIMATE_KEYS,
  ) as PricingDisplayLabels["estimate"];

  assertRecord(
    root["sectionLabels"],
    "pricing-display-labels.json sectionLabels",
  );
  const sectionRecord = root["sectionLabels"];
  const sectionLabels = {} as Record<
    (typeof PRICING_SECTION_ORDER)[number],
    string
  >;
  for (const id of PRICING_SECTION_ORDER) {
    assertNonEmptyString(
      sectionRecord[id],
      `pricing-display-labels.json sectionLabels.${id}`,
    );
    sectionLabels[id] = sectionRecord[id];
  }

  return {
    units: {
      m2: units["m2"] ?? "",
      linear_m: units["linear_m"] ?? "",
      item: units["item"] ?? "",
      fixed: units["fixed"] ?? "",
      percent: units["percent"] ?? "",
    },
    catalog,
    estimate,
    sectionLabels,
  };
}
