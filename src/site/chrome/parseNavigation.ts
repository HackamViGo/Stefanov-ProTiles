/**
 * @file ARCHITECTURE.md — validates navigation Data for the site chrome.
 */

type NavigationData = {
  links: { href: string; label: string }[];
  contactLabel: string;
  contactHref: string;
};

type FooterData = {
  sentence: string;
  companyName: string;
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses navigation.json after a shape check.
 *
 * @param raw - Parsed navigation.json.
 * @returns Navigation data.
 */
export function parseNavigationData(raw: unknown): NavigationData {
  assertRecord(raw, "navigation.json");
  return raw as NavigationData;
}

/**
 * Parses footer.json after a shape check.
 *
 * @param raw - Parsed footer.json.
 * @returns Footer copy data.
 */
export function parseFooterData(raw: unknown): FooterData {
  assertRecord(raw, "footer.json");
  return raw as FooterData;
}
