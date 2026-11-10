/**
 * @file validates services Data JSON before mapping.
 */

import { parseCatalogItem } from "../shared/parseCatalogItem";
import { assertNonEmptyString } from "../site/assertContentStrings";

/**
 * Parsed services.json payload for the services route and home grid.
 */
export type ServicesData = {
  /** Section label above the grid. */
  sectionLabel: string;
  /** Page section title. */
  title: string;
  /** Introductory paragraph. */
  lead: string;
  /** Service card rows. */
  items: ReturnType<typeof parseCatalogItem>[];
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses services.json after required-field checks.
 *
 * @param raw - Parsed services.json.
 * @returns Services section label, title, lead, and catalog items.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parseServicesData(raw: unknown): ServicesData {
  assertRecord(raw, "services.json");
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["sectionLabel"], "services.json sectionLabel");
  assertNonEmptyString(record["title"], "services.json title");
  assertNonEmptyString(record["lead"], "services.json lead");
  if (!Array.isArray(record["items"])) {
    throw new Error("services.json items must be an array");
  }
  const items = record["items"].map((entry, index) =>
    parseCatalogItem(entry, `services.json items[${String(index)}]`),
  );
  return {
    sectionLabel: record["sectionLabel"],
    title: record["title"],
    lead: record["lead"],
    items,
  };
}
