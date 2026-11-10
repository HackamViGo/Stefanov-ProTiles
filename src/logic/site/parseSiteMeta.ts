/**
 * @file validates content/site/site-meta.json before layout metadata uses it.
 */

import type {
  SiteBrandLockup,
  SiteDocumentTitleKey,
  SiteMetaViewModel,
} from "../../contracts/site/siteMeta";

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
 * Parses content/site/site-meta.json after required-field checks.
 *
 * @param raw - Parsed content/site/site-meta.json.
 * @returns Site-wide metadata copy for document titles and SEO.
 * @throws {Error} When required fields are missing or invalid.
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

  assertNonEmptyString(record["titleSeparator"], "titleSeparator");

  if (
    typeof record["brandLockup"] !== "object" ||
    record["brandLockup"] === null
  ) {
    throw new Error("site-meta.json brandLockup must be a JSON object");
  }
  const brandRaw = record["brandLockup"] as Record<string, unknown>;
  assertNonEmptyString(brandRaw["nameLine"], "brandLockup.nameLine");
  assertNonEmptyString(brandRaw["tagline"], "brandLockup.tagline");
  assertNonEmptyString(brandRaw["ariaPrefix"], "brandLockup.ariaPrefix");
  const brandLockup: SiteBrandLockup = {
    nameLine: brandRaw["nameLine"],
    tagline: brandRaw["tagline"],
    ariaPrefix: brandRaw["ariaPrefix"],
  };

  return {
    siteName,
    description,
    titleSeparator: record["titleSeparator"],
    brandLockup,
    documentTitles: record["documentTitles"] as Record<
      SiteDocumentTitleKey,
      string
    >,
  };
}
