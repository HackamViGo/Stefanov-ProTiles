/**
 * @file ARCHITECTURE.md — validates site-meta.json before layout metadata uses it.
 */

import type {
  SiteDocumentTitleKey,
  SiteMetaViewModel,
} from "../../contracts/siteMeta";

const DOCUMENT_TITLE_KEYS: SiteDocumentTitleKey[] = [
  "home",
  "services",
  "projects",
  "about-us",
  "privacy-policy",
  "price-list",
  "contacts",
  "calculator",
];

function assertNonEmptyString(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`site-meta.json ${field} must be a non-empty string`);
  }
}

/**
 * Parses site-meta.json after required-field checks.
 *
 * @param raw - Parsed site-meta.json.
 * @returns Site-wide metadata copy for document titles and SEO.
 */
export function parseSiteMeta(raw: unknown): SiteMetaViewModel {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("site-meta.json must be a JSON object");
  }

  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["siteName"], "siteName");
  assertNonEmptyString(record["description"], "description");
  const siteName = record["siteName"];
  const description = record["description"];

  if (
    typeof record["documentTitles"] !== "object" ||
    record["documentTitles"] === null
  ) {
    throw new Error("site-meta.json documentTitles must be a JSON object");
  }

  const titles = record["documentTitles"] as Record<string, unknown>;
  for (const key of DOCUMENT_TITLE_KEYS) {
    assertNonEmptyString(titles[key], `documentTitles.${key}`);
  }

  return {
    siteName,
    description,
    documentTitles: record["documentTitles"] as Record<
      SiteDocumentTitleKey,
      string
    >,
  };
}
