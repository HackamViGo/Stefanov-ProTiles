/**
 * @file header and footer props for the app shell.
 */

import { formatMaskedPhone } from "../../contracts/contacts/contactChannels";
import type {
  SiteChromeViewModel,
  SiteThemeMenuCopy,
} from "../../contracts/site/siteChrome";
import { formatFooterYear } from "./mapCatalogItems";
import { readContentJson } from "../shared/readContentJson";
import { readPublicContactInfo } from "../shared/readPublicContact";
import { parseChromeUi } from "./parseChromeUi";
import { parseFooterData, parseNavigationData } from "./parseNavigation";
import { parseSiteMeta } from "./parseSiteMeta";

/**
 * Loads navigation, footer, and chrome UI labels for every route.
 * {@link readContentJson} {@link parseNavigationData} {@link parseFooterData}
 * {@link formatFooterYear} {@link readPublicContactInfo}
 * {@link formatMaskedPhone}
 *
 * @returns Header and footer props for the site shell.
 */
export function loadSiteChrome(): SiteChromeViewModel {
  const navigation = parseNavigationData(
    readContentJson("content/site/navigation.json"),
  );
  const footer = parseFooterData(readContentJson("content/site/footer.json"));
  const ui = parseChromeUi(readContentJson("content/site/chrome-ui.json"));
  const { brandLockup } = parseSiteMeta(
    readContentJson("content/site/site-meta.json"),
  );
  const { phone } = readPublicContactInfo();
  const theme: SiteThemeMenuCopy = {
    menuLabel: ui.themeMenuLabel,
    choiceLabel: ui.themeChoiceLabel,
    options: [
      { id: "light" as const, label: ui.themeOptions.light },
      { id: "dark" as const, label: ui.themeOptions.dark },
      { id: "system" as const, label: ui.themeOptions.system },
    ],
  };
  return {
    header: {
      brandLockup,
      links: navigation.links,
      contactLabel: navigation.contactLabel,
      contactHref: navigation.contactHref,
      skipToContent: ui.skipToContent,
      mainNavLabel: ui.mainNavLabel,
      mobileNavLabel: ui.mobileNavLabel,
      brandOpenMenu: ui.brandOpenMenu,
      brandCloseMenu: ui.brandCloseMenu,
      call:
        phone === null
          ? null
          : {
              phone,
              maskedLabel: formatMaskedPhone(phone),
              label: navigation.callLabel,
            },
      theme,
    },
    footer: {
      brandLockup,
      sentence: footer.sentence,
      links: navigation.links,
      year: formatFooterYear(footer.companyName),
      navLabel: ui.footerNavLabel,
      theme,
    },
  };
}
