/**
 * @file validates content/site/not-found.json.
 */

import type { NotFoundPageViewModel } from "../../contracts/site/notFoundPage";

function assertNonEmptyString(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`not-found.json ${field} must be a non-empty string`);
  }
}

/**
 * Parses not-found.json after required-field checks.
 *
 * @param raw - Parsed JSON from Data.
 * @returns Validated not-found view model.
 * @throws {Error} When required fields are missing or empty.
 */
export function parseNotFoundPage(raw: unknown): NotFoundPageViewModel {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("not-found.json must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["title"], "title");
  assertNonEmptyString(record["message"], "message");
  assertNonEmptyString(record["homeLabel"], "homeLabel");
  assertNonEmptyString(record["homeHref"], "homeHref");
  return {
    title: record["title"],
    message: record["message"],
    homeLabel: record["homeLabel"],
    homeHref: record["homeHref"],
  };
}
