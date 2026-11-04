/**
 * @file ARCHITECTURE.md — header and footer props for the app shell.
 */

import type { SiteChromeViewModel } from "../../contracts/siteChrome";
import { formatFooterYear } from "../marketing/mapCatalogItems";
import { readContentJson } from "../shared/readContentJson";
import { parseFooterData, parseNavigationData } from "./parseNavigation";

type ChromeUiData = {
  skipToContent: string;
  mainNavLabel: string;
  mobileNavLabel: string;
  footerNavLabel: string;
  brandOpenMenu: string;
  brandCloseMenu: string;
  themeMenuLabel: string;
  themeChoiceLabel: string;
  themeOptions: { light: string; dark: string; system: string };
};

/**
 * Loads navigation, footer, and chrome UI labels for every route.
 * {@link readContentJson} {@link parseNavigationData} {@link parseFooterData}
 * {@link formatFooterYear}
 *
 * @returns Header and footer props for the site shell.
 */
export function loadSiteChrome(): SiteChromeViewModel {
  const navigation = parseNavigationData(
    readContentJson("content/navigation.json"),
  );
  const footer = parseFooterData(readContentJson("content/footer.json"));
  const ui = readContentJson("content/chrome-ui.json") as ChromeUiData;
  return {
    header: {
      links: navigation.links,
      contactLabel: navigation.contactLabel,
      contactHref: navigation.contactHref,
      skipToContent: ui.skipToContent,
      mainNavLabel: ui.mainNavLabel,
      mobileNavLabel: ui.mobileNavLabel,
      brandOpenMenu: ui.brandOpenMenu,
      brandCloseMenu: ui.brandCloseMenu,
      theme: {
        menuLabel: ui.themeMenuLabel,
        choiceLabel: ui.themeChoiceLabel,
        options: [
          { id: "light" as const, label: ui.themeOptions.light },
          { id: "dark" as const, label: ui.themeOptions.dark },
          { id: "system" as const, label: ui.themeOptions.system },
        ],
      },
    },
    footer: {
      sentence: footer.sentence,
      links: navigation.links,
      year: formatFooterYear(footer.companyName),
      navLabel: ui.footerNavLabel,
    },
  };
}
