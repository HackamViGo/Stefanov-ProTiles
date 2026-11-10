/**
 * @file site shell view model shared by Logic and templates.
 */

import type { SiteBrandLockup } from "./siteMeta";
import type { ThemeChoice } from "./themeChoice";

/** Header, footer, and navigation copy for the site shell. */
export type SiteChromeViewModel = {
  /** Header bar copy, links, and theme menu. */
  header: {
    brandLockup: SiteBrandLockup;
    links: { href: string; label: string }[];
    contactLabel: string;
    contactHref: string;
    skipToContent: string;
    mainNavLabel: string;
    mobileNavLabel: string;
    brandOpenMenu: string;
    brandCloseMenu: string;
    theme: {
      menuLabel: string;
      choiceLabel: string;
      options: { id: ThemeChoice; label: string }[];
    };
  };
  /** Footer copy, links, and copyright year. */
  footer: {
    brandLockup: SiteBrandLockup;
    sentence: string;
    links: { href: string; label: string }[];
    year: string;
    navLabel: string;
  };
};
