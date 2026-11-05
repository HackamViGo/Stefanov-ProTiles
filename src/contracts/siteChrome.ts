/**
 * @file UI-LOGIC-DATA.md — site shell view model shared by Logic and templates.
 */

import type { SiteBrandLockup } from "./siteMeta";
import type { ThemeChoice } from "./themeChoice";

export type SiteChromeViewModel = {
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
  footer: {
    brandLockup: SiteBrandLockup;
    sentence: string;
    links: { href: string; label: string }[];
    year: string;
    navLabel: string;
  };
};
