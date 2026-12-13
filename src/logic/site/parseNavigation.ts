/**
 * @file validates navigation Data for the site chrome.
 */

import { assertNonEmptyString } from "./assertContentStrings";
import { assertSafeSiteHref } from "../shared/assertSafeSiteHref";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";

type NavigationData = {
  links: { href: string; label: string }[];
  contactLabel: string;
  contactHref: string;
  callLabel: string;
};

type FooterData = {
  sentence: string;
  companyName: string;
};

function parseNavLink(
  raw: unknown,
  path: string,
): { href: string; label: string } {
  const record = assertJsonRecord(raw, path);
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
  const record = assertJsonRecord(raw, "navigation.json");
  if (!Array.isArray(record["links"])) {
    throw new Error("navigation.json links must be an array");
  }
  const links = record["links"].map((entry, index) =>
    parseNavLink(entry, `navigation.json links[${String(index)}]`),
  );
  assertNonEmptyString(record["contactLabel"], "navigation.json contactLabel");
  assertNonEmptyString(record["contactHref"], "navigation.json contactHref");
  assertSafeSiteHref(record["contactHref"], "navigation.json contactHref");
  assertNonEmptyString(record["callLabel"], "navigation.json callLabel");
  return {
    links,
    contactLabel: record["contactLabel"],
    contactHref: record["contactHref"],
    callLabel: record["callLabel"],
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
  const record = assertJsonRecord(raw, "footer.json");
  assertNonEmptyString(record["sentence"], "footer.json sentence");
  assertNonEmptyString(record["companyName"], "footer.json companyName");
  return {
    sentence: record["sentence"],
    companyName: record["companyName"],
  };
}
