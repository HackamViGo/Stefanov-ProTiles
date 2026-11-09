/**
 * @file inquiry message lines appended after calculator recompute.
 */

import { readContentJson } from "../shared/readContentJson";
import { assertNonEmptyString } from "../marketing/assertContentStrings";

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/** Templates appended to inquiry messages after server recompute. */
export type InquiryCalculatorAppendCopy = {
  /** First line with branch and tariff version placeholders. */
  headerLine: string;
  /** Trusted total line with `{total}` placeholder. */
  trustedTotalLine: string;
  /** Rejected client total when tampering is detected. */
  rejectedClientTotalLine: string;
};

function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return Object.entries(values).reduce(
    (line, [key, value]) => line.replace(`{${key}}`, value),
    template,
  );
}

let cached: InquiryCalculatorAppendCopy | null = null;

/**
 * Loads append copy for calculator-enriched inquiries.
 *
 * @returns Parsed append templates from Data.
 */
export function loadInquiryCalculatorAppend(): InquiryCalculatorAppendCopy {
  if (cached !== null) {
    return cached;
  }
  const raw = readContentJson(
    "content/calculator/inquiry-calculator-append.json",
  );
  assertRecord(raw, "inquiry-calculator-append.json");
  const headerLine = raw["headerLine"];
  assertNonEmptyString(headerLine, "inquiry-calculator-append.json headerLine");
  const trustedTotalLine = raw["trustedTotalLine"];
  assertNonEmptyString(
    trustedTotalLine,
    "inquiry-calculator-append.json trustedTotalLine",
  );
  const rejectedClientTotalLine = raw["rejectedClientTotalLine"];
  assertNonEmptyString(
    rejectedClientTotalLine,
    "inquiry-calculator-append.json rejectedClientTotalLine",
  );
  const copy: InquiryCalculatorAppendCopy = {
    headerLine,
    trustedTotalLine,
    rejectedClientTotalLine,
  };
  cached = copy;
  return copy;
}

/**
 * Formats one append line with `{placeholder}` tokens.
 *
 * @param template - Line template from Data.
 * @param values - Placeholder replacements.
 * @returns Filled line string.
 */
export function formatInquiryCalculatorLine(
  template: string,
  values: Record<string, string>,
): string {
  return fillTemplate(template, values);
}
