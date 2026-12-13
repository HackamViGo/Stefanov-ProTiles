/**
 * @file site shell view model shared by Logic and templates.
 */

import type { SiteBrandLockup } from "./siteMeta";
import type { ThemeChoice } from "./themeChoice";

/** Theme menu copy shared by the footer and the mobile drawer (C13-4). */
export type SiteThemeMenuCopy = {
  /** Accessible name of the theme trigger („Тема“). */
  menuLabel: string;
  /** Accessible name of the open choice list. */
  choiceLabel: string;
  /** The three choices with their Bulgarian labels. */
  options: { id: ThemeChoice; label: string }[];
};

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
    /** Call pill data (C13-2); null when no phone is configured. */
    call: { phone: string; maskedLabel: string; label: string } | null;
    theme: SiteThemeMenuCopy;
  };
  /** Footer copy, links, and copyright year. */
  footer: {
    brandLockup: SiteBrandLockup;
    sentence: string;
    links: { href: string; label: string }[];
    year: string;
    navLabel: string;
    theme: SiteThemeMenuCopy;
  };
};
