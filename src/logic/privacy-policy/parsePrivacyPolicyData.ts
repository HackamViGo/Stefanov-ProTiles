/**
 * @file validates content/privacy-policy.json.
 */

import type { PrivacyPolicyPageViewModel } from "../../contracts/privacy-policy/privacyPolicyPage";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";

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
  assertIsJsonRecord(raw, "privacy-policy.json");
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
