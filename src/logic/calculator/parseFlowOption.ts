/**
 * @file option parsing for calculator flows.
 */

import type { OptionDefinition } from "../../contracts/calculator/flow";
import { assertString } from "./parseFlowAssert";

function readOptionKind(
  raw: Record<string, unknown>,
  path: string,
): OptionDefinition["kind"] {
  const kind = raw["kind"];
  if (kind !== "choice" && kind !== "toggle" && kind !== "quantity") {
    throw new Error(`${path}.kind is invalid`);
  }
  return kind;
}

const OPTION_UNITS = ["m2", "linear_m", "item", "cm"] as const;

type OptionUnit = (typeof OPTION_UNITS)[number];

function isOptionUnit(value: unknown): value is OptionUnit {
  return OPTION_UNITS.some((unit) => unit === value);
}

type StringOptionField =
  | "descriptionBg"
  | "catalogCode"
  | "baseCatalogCode"
  | "measureId"
  | "quantityFrom";

type PositiveNumberOptionField = "step" | "measureValue";

function assignStringField(
  option: OptionDefinition,
  record: Record<string, unknown>,
  field: StringOptionField,
): void {
  const value = record[field];
  if (typeof value === "string") {
    option[field] = value;
  }
}

function assignPositiveNumberField(
  option: OptionDefinition,
  record: Record<string, unknown>,
  field: PositiveNumberOptionField,
): void {
  const value = record[field];
  if (typeof value === "number" && value > 0) {
    option[field] = value;
  }
}

function assignOptionalOptionFields(
  option: OptionDefinition,
  record: Record<string, unknown>,
): void {
  assignStringField(option, record, "descriptionBg");
  assignStringField(option, record, "catalogCode");
  assignStringField(option, record, "baseCatalogCode");
  if (isOptionUnit(record["unit"])) {
    option.unit = record["unit"];
  }
  assignPositiveNumberField(option, record, "step");
  assignStringField(option, record, "measureId");
  assignPositiveNumberField(option, record, "measureValue");
  assignStringField(option, record, "quantityFrom");
  if (record["routesToFinal"] === true) {
    option.routesToFinal = true;
  }
  if (record["clearsGroup"] === true) {
    option.clearsGroup = true;
  }
  if (record["includedInPackage"] === true) {
    option.includedInPackage = true;
  }
  if (record["catalogPriceHint"] === "hide") {
    option.catalogPriceHint = "hide";
  }
  if (record["branchGate"] === true) {
    option.branchGate = true;
  }
  const laborRateFactor = record["laborRateFactor"];
  if (
    typeof laborRateFactor === "number" &&
    Number.isFinite(laborRateFactor) &&
    laborRateFactor > 0
  ) {
    option.laborRateFactor = laborRateFactor;
  }
}

function assertQuantityCatalogMeasureExclusivity(
  option: OptionDefinition,
  path: string,
): void {
  if (option.kind !== "quantity") {
    return;
  }
  if (option.catalogCode === undefined || option.measureId === undefined) {
    return;
  }
  throw new Error(`${path} cannot have both catalogCode and measureId`);
}

function assertMeasureValueRequiresChoiceMeasure(
  option: OptionDefinition,
  path: string,
): void {
  if (option.measureValue === undefined) {
    return;
  }
  if (option.kind === "choice" && option.measureId !== undefined) {
    return;
  }
  throw new Error(`${path} measureValue requires choice with measureId`);
}

function assertChoiceRoutingWhenNoCatalog(
  option: OptionDefinition,
  path: string,
  allowAnswerOnly: boolean,
): void {
  if (allowAnswerOnly || option.kind !== "choice") {
    return;
  }
  if (
    option.routesToFinal === true ||
    option.catalogCode !== undefined ||
    option.clearsGroup === true ||
    option.includedInPackage === true ||
    option.branchGate === true
  ) {
    return;
  }
  const hasRouting =
    option.measureId !== undefined ||
    option.quantityFrom !== undefined ||
    option.laborRateFactor !== undefined;
  if (hasRouting) {
    return;
  }
  throw new Error(`${path} must affect routing, pricing, or package status`);
}

function validateOptionRules(
  option: OptionDefinition,
  path: string,
  allowAnswerOnly = false,
): void {
  assertQuantityCatalogMeasureExclusivity(option, path);
  assertMeasureValueRequiresChoiceMeasure(option, path);
  assertChoiceRoutingWhenNoCatalog(option, path, allowAnswerOnly);
}

/**
 * Parses one option object from flow JSON.
 *
 * @param raw - Raw option JSON.
 * @param path - Validation path.
 * @param allowAnswerOnly - Whether routing-less choice is allowed.
 * @returns Parsed option.
 * @throws {Error} When kind, catalog, or routing rules fail.
 */
export function parseOption(
  raw: unknown,
  path: string,
  allowAnswerOnly = false,
): OptionDefinition {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`${path} must be an object`);
  }
  const record = raw as Record<string, unknown>;
  assertString(record["id"], `${path}.id`);
  const kind = readOptionKind(record, path);
  assertString(record["titleBg"], `${path}.titleBg`);
  const option: OptionDefinition = {
    id: record["id"],
    kind,
    titleBg: record["titleBg"],
  };
  assignOptionalOptionFields(option, record);
  validateOptionRules(option, path, allowAnswerOnly);
  return option;
}
