/**
 * @file validates a single catalog row from services/projects JSON.
 */

import { assertNonEmptyString } from "../site/assertContentStrings";
import { assertSafeSiteHref, assertSiteMediaPath } from "./assertSafeSiteHref";

/**
 * One service or project card row from marketing JSON.
 */
export type MarketingCatalogItem = {
  /** Stable item id. */
  id: string;
  /** Target route or external href. */
  href: string;
  /** Card title. */
  title: string;
  /** Short summary under the title. */
  summary: string;
  /** Image path under public/. */
  photoSrc: string;
  /** Image alt text. */
  photoAlt: string;
  /** Tall layout variant when true. */
  tall?: boolean;
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses one catalog item after required-field checks.
 *
 * @param raw - One item from services.json or projects.json.
 * @param path - Error path prefix.
 * @returns Validated catalog row.
 * @throws {Error} When shape or required strings are invalid.
 */
export function parseCatalogItem(
  raw: unknown,
  path: string,
): MarketingCatalogItem {
  assertRecord(raw, path);
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["id"], `${path}.id`);
  assertNonEmptyString(record["href"], `${path}.href`);
  assertSafeSiteHref(record["href"], `${path}.href`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["summary"], `${path}.summary`);
  assertNonEmptyString(record["photoSrc"], `${path}.photoSrc`);
  assertSiteMediaPath(record["photoSrc"], `${path}.photoSrc`);
  assertNonEmptyString(record["photoAlt"], `${path}.photoAlt`);
  const item: MarketingCatalogItem = {
    id: record["id"],
    href: record["href"],
    title: record["title"],
    summary: record["summary"],
    photoSrc: record["photoSrc"],
    photoAlt: record["photoAlt"],
  };
  if (record["tall"] !== undefined && typeof record["tall"] !== "boolean") {
    throw new Error(`${path}.tall must be a boolean when present`);
  }
  if (record["tall"] === true) {
    item.tall = true;
  }
  return item;
}
