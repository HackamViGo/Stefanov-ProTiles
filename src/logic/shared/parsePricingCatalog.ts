/**
 * @file validates content/site/list-of-prices.json.
 */

import type { StairsPricingRules } from "../../contracts/calculator/catalog";
import { assertNonEmptyString } from "../site/assertContentStrings";
import type {
  CatalogItem,
  LaborPriceKind,
  PricingCatalog,
  PricingSectionId,
} from "./pricingTypes";
import { PRICING_SECTION_ORDER } from "./pricingTypes";

const CATALOG_UNITS = [
  "m2",
  "linear_m",
  "item",
  "fixed",
  "percent",
] as const satisfies readonly CatalogItem["unit"][];

const LABOR_PRICE_KINDS = [
  "priced",
  "from_price",
  "quotation_required",
  "inspection_required",
  "complimentary_labor",
  "included_in_package",
] as const satisfies readonly LaborPriceKind[];

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

function isCatalogUnit(value: string): value is CatalogItem["unit"] {
  return (CATALOG_UNITS as readonly string[]).includes(value);
}

function isLaborPriceKind(value: string): value is LaborPriceKind {
  return (LABOR_PRICE_KINDS as readonly string[]).includes(value);
}

function isPricingSectionId(value: string): value is PricingSectionId {
  return (PRICING_SECTION_ORDER as readonly string[]).includes(value);
}

function assertFiniteNumber(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${path} must be a finite number`);
  }
  return value;
}

function parsePricingCatalogItem(raw: unknown, path: string): CatalogItem {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["code"], `${path}.code`);
  assertNonEmptyString(record["titleBg"], `${path}.titleBg`);
  const unitRaw = record["unit"];
  if (typeof unitRaw !== "string" || !isCatalogUnit(unitRaw)) {
    throw new Error(`${path}.unit must be a supported catalog unit`);
  }
  const kindRaw = record["laborPriceKind"];
  if (typeof kindRaw !== "string" || !isLaborPriceKind(kindRaw)) {
    throw new Error(
      `${path}.laborPriceKind must be a supported labor price kind`,
    );
  }
  assertNonEmptyString(record["visibility"], `${path}.visibility`);
  const sectionRaw = record["section"];
  if (typeof sectionRaw !== "string" || !isPricingSectionId(sectionRaw)) {
    throw new Error(`${path}.section must be a known pricing section id`);
  }
  const item: CatalogItem = {
    code: record["code"],
    titleBg: record["titleBg"],
    unit: unitRaw,
    laborPriceKind: kindRaw,
    visibility: record["visibility"],
    section: sectionRaw,
  };
  if (record["amountMinor"] !== undefined) {
    item.amountMinor = assertFiniteNumber(
      record["amountMinor"],
      `${path}.amountMinor`,
    );
  }
  if (record["laborPriceCatalogBg"] !== undefined) {
    assertNonEmptyString(
      record["laborPriceCatalogBg"],
      `${path}.laborPriceCatalogBg`,
    );
    item.laborPriceCatalogBg = record["laborPriceCatalogBg"];
  }
  return item;
}

function parseStairsPricingRules(
  raw: unknown,
  path: string,
): StairsPricingRules {
  const record = assertRecord(raw, path);
  const minimumBillableMetersPerTread = assertFiniteNumber(
    record["minimumBillableMetersPerTread"],
    `${path}.minimumBillableMetersPerTread`,
  );
  const shapeRecord = assertRecord(
    record["shapeSurchargePercent"],
    `${path}.shapeSurchargePercent`,
  );
  const shapeSurchargePercent = {
    straight: assertFiniteNumber(
      shapeRecord["straight"],
      `${path}.shapeSurchargePercent.straight`,
    ),
    curved: assertFiniteNumber(
      shapeRecord["curved"],
      `${path}.shapeSurchargePercent.curved`,
    ),
    spiral: assertFiniteNumber(
      shapeRecord["spiral"],
      `${path}.shapeSurchargePercent.spiral`,
    ),
  };
  return {
    minimumBillableMetersPerTread,
    shapeSurchargePercent,
  };
}

function parsePricingRules(
  raw: unknown,
  path: string,
): PricingCatalog["pricingRules"] {
  const record = assertRecord(raw, path);
  if (record["stairs"] === undefined) {
    return undefined;
  }
  return {
    stairs: parseStairsPricingRules(record["stairs"], `${path}.stairs`),
  };
}

/**
 * Validates list-of-prices.json after {@link readContentJson}.
 *
 * @param raw - Parsed catalog root.
 * @returns Typed pricing catalog including optional pricing rules.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parsePricingCatalog(raw: unknown): PricingCatalog {
  const record = assertRecord(raw, "list-of-prices.json");
  assertNonEmptyString(
    record["tariffVersion"],
    "list-of-prices.json tariffVersion",
  );
  if (!Array.isArray(record["items"])) {
    throw new Error("list-of-prices.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parsePricingCatalogItem(
      entry,
      `list-of-prices.json items[${String(index)}]`,
    ),
  );
  const catalog: PricingCatalog = {
    tariffVersion: record["tariffVersion"],
    items,
  };
  if (record["pricingRules"] !== undefined) {
    const pricingRules = parsePricingRules(
      record["pricingRules"],
      "list-of-prices.json pricingRules",
    );
    if (pricingRules !== undefined) {
      catalog.pricingRules = pricingRules;
    }
  }
  return catalog;
}
