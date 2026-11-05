/**
 * @file ARCHITECTURE.md — validates content/chrome-ui.json for the site shell.
 */

import type { SiteChromeViewModel } from "../../contracts/siteChrome";

function assertNonEmptyString(
  value: unknown,
  field: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`chrome-ui.json ${field} must be a non-empty string`);
  }
}

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

type ChromeUiData = Pick<
  SiteChromeViewModel["header"],
  | "skipToContent"
  | "mainNavLabel"
  | "mobileNavLabel"
  | "brandOpenMenu"
  | "brandCloseMenu"
> & {
  footerNavLabel: SiteChromeViewModel["footer"]["navLabel"];
  themeMenuLabel: SiteChromeViewModel["header"]["theme"]["menuLabel"];
  themeChoiceLabel: SiteChromeViewModel["header"]["theme"]["choiceLabel"];
  themeOptions: {
    light: string;
    dark: string;
    system: string;
  };
};

/**
 * Parses chrome-ui.json after required-field checks.
 *
 * @param raw - Parsed chrome-ui.json.
 * @returns Chrome UI labels for header and footer.
 */
export function parseChromeUi(raw: unknown): ChromeUiData {
  assertRecord(raw, "chrome-ui.json");
  const record = raw;
  assertNonEmptyString(record["skipToContent"], "skipToContent");
  assertNonEmptyString(record["mainNavLabel"], "mainNavLabel");
  assertNonEmptyString(record["mobileNavLabel"], "mobileNavLabel");
  assertNonEmptyString(record["footerNavLabel"], "footerNavLabel");
  assertNonEmptyString(record["brandOpenMenu"], "brandOpenMenu");
  assertNonEmptyString(record["brandCloseMenu"], "brandCloseMenu");
  assertNonEmptyString(record["themeMenuLabel"], "themeMenuLabel");
  assertNonEmptyString(record["themeChoiceLabel"], "themeChoiceLabel");

  assertRecord(record["themeOptions"], "themeOptions");
  const themeOptions = record["themeOptions"];
  assertNonEmptyString(themeOptions["light"], "themeOptions.light");
  assertNonEmptyString(themeOptions["dark"], "themeOptions.dark");
  assertNonEmptyString(themeOptions["system"], "themeOptions.system");

  return {
    skipToContent: record["skipToContent"],
    mainNavLabel: record["mainNavLabel"],
    mobileNavLabel: record["mobileNavLabel"],
    footerNavLabel: record["footerNavLabel"],
    brandOpenMenu: record["brandOpenMenu"],
    brandCloseMenu: record["brandCloseMenu"],
    themeMenuLabel: record["themeMenuLabel"],
    themeChoiceLabel: record["themeChoiceLabel"],
    themeOptions: {
      light: themeOptions["light"],
      dark: themeOptions["dark"],
      system: themeOptions["system"],
    },
  };
}
