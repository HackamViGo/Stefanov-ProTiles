/**
 * @file ARCHITECTURE.md — header and footer props for the app shell.
 */

import { formatFooterYear } from "../marketing/mapCatalogItems";
import { readContentJson } from "../shared/readContentJson";
import { parseFooterData, parseNavigationData } from "./parseNavigation";

/**
 * Loads navigation and footer copy for every route.
 * {@link readContentJson} {@link parseNavigationData} {@link parseFooterData}
 * {@link formatFooterYear}
 *
 * @returns Header and footer props for the site shell.
 */
export function loadSiteChrome() {
  const navigation = parseNavigationData(
    readContentJson("content/navigation.json"),
  );
  const footer = parseFooterData(readContentJson("content/footer.json"));
  return {
    header: {
      links: navigation.links,
      contactLabel: navigation.contactLabel,
      contactHref: navigation.contactHref,
    },
    footer: {
      sentence: footer.sentence,
      links: navigation.links,
      year: formatFooterYear(footer.companyName),
    },
  };
}
