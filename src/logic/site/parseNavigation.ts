/**
 * @file validates navigation Data for the site chrome.
 */

import { assertNonEmptyString } from "./assertContentStrings";
import { assertSafeSiteHref } from "../shared/assertSafeSiteHref";

type NavigationData = {
  links: { href: string; label: string }[];
  contactLabel: string;
  contactHref: string;
};

type FooterData = {
  sentence: string;
  companyName: string;
};

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
  return value as Record<string, unknown>;
}

function parseNavLink(
  raw: unknown,
  path: string,
): { href: string; label: string } {
  const record = assertRecord(raw, path);
  assertNonEmptyString(record["href"], `${path}.href`);
  assertSafeSiteHref(record["href"], `${path}.href`);
  assertNonEmptyString(record["label"], `${path}.label`);
  return { href: record["href"], label: record["label"] };
}

/**
 * Parses navigation.json after a shape check.
 *
 * @param raw - Parsed navigation.json.
 * @returns Navigation data.
 * @throws {Error} When links or contact fields are invalid.
 */
export function parseNavigationData(raw: unknown): NavigationData {
  const record = assertRecord(raw, "navigation.json");
  if (!Array.isArray(record["links"])) {
    throw new Error("navigation.json links must be an array");
  }
  const links = record["links"].map((entry, index) =>
    parseNavLink(entry, `navigation.json links[${String(index)}]`),
  );
  assertNonEmptyString(record["contactLabel"], "navigation.json contactLabel");
  assertNonEmptyString(record["contactHref"], "navigation.json contactHref");
  assertSafeSiteHref(record["contactHref"], "navigation.json contactHref");
  return {
    links,
    contactLabel: record["contactLabel"],
    contactHref: record["contactHref"],
  };
}

/**
 * Parses footer.json after a shape check.
 *
 * @param raw - Parsed footer.json.
 * @returns Footer copy data.
 * @throws {Error} When required strings are missing.
 */
export function parseFooterData(raw: unknown): FooterData {
  const record = assertRecord(raw, "footer.json");
  assertNonEmptyString(record["sentence"], "footer.json sentence");
  assertNonEmptyString(record["companyName"], "footer.json companyName");
  return {
    sentence: record["sentence"],
    companyName: record["companyName"],
  };
}
