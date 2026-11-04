/**
 * @file ARCHITECTURE.md — header and footer props for the app shell.
 */

import { readContentJson } from "../shared/readContentJson";
import { formatFooterYear } from "../marketing/mapCatalogItems";
import { parseHomeData, parseNavigationData } from "../marketing/parseHomeData";

/**
 * Loads navigation and footer copy for every route.
 * {@link readContentJson} {@link parseNavigationData} {@link parseHomeData}
 * {@link formatFooterYear}
 *
 * @returns Header and footer props for the site shell.
 */
export function loadSiteChrome() {
  const navigation = parseNavigationData(
    readContentJson("content/navigation.json"),
  );
  const home = parseHomeData(readContentJson("content/home.json"));
  return {
    header: {
      links: navigation.links,
      contactLabel: navigation.contactLabel,
      contactHref: navigation.contactHref,
    },
    footer: {
      sentence: home.footer.sentence,
      links: navigation.links,
      year: formatFooterYear(home.footer.companyName),
    },
  };
}
