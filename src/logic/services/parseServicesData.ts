/**
 * @file validates services Data JSON before mapping.
 */

import { parseCatalogItem } from "../shared/parseCatalogItem";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";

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

/**
 * Parses services.json after required-field checks.
 *
 * @param raw - Parsed services.json.
 * @returns Services section label, title, lead, and catalog items.
 * @throws {Error} When required fields or item rows are invalid.
 */
export function parseServicesData(raw: unknown): ServicesData {
  const record = assertJsonRecord(raw, "services.json");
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
