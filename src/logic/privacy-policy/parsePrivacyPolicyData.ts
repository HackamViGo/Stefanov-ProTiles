/**
 * @file validates content/privacy-policy.json.
 */

import type { PrivacyPolicyPageViewModel } from "../../contracts/privacy-policy/privacyPolicyPage";
import { assertNonEmptyString } from "../site/assertContentStrings";

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses privacy-policy.json after required-field checks.
 *
 * @param raw - Parsed privacy-policy.json.
 * @returns Policy paragraphs for the privacy page.
 * @throws {Error} When paragraphs are missing or invalid.
 */
export function parsePrivacyPolicyData(
  raw: unknown,
): Pick<PrivacyPolicyPageViewModel, "paragraphs"> {
  assertRecord(raw, "privacy-policy.json");
  const paragraphsRaw = raw["paragraphs"];
  if (!Array.isArray(paragraphsRaw)) {
    throw new Error("privacy-policy.json paragraphs must be an array");
  }
  if (paragraphsRaw.length === 0) {
    throw new Error(
      "privacy-policy.json paragraphs must contain at least one entry",
    );
  }
  const paragraphs = paragraphsRaw.map((entry, index) => {
    assertNonEmptyString(
      entry,
      `privacy-policy.json paragraphs[${String(index)}]`,
    );
    return entry;
  });
  return { paragraphs };
}
