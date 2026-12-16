/**
 * @file site shell view model shared by Logic and templates.
 */

import { formatMaskedPhone } from "../contacts/contactChannels";
import type { SiteBrandLockup } from "./siteMeta";
import type { ThemeChoice } from "./themeChoice";

/** Header call pill data (C13-2): the raw phone, its masked label and the button text. */
export type SiteCallAction = {
  /** Raw public phone used for the `tel:` link. */
  phone: string;
  /** Masked Bulgarian mobile shown in the pill, such as `+359 88X XXX XXX`. */
  maskedLabel: string;
  /** Button text from the navigation content. */
  label: string;
};

/**
 * Builds the call action shared by the header pill and the service page end block.
 *
 * @param phone - Raw public phone, or null when none is configured.
 * @param label - Button text from the navigation content.
 * @returns The call action, or null when no phone is configured.
 */
export function buildCallAction(
  phone: string | null,
  label: string,
): SiteCallAction | null {
  if (phone === null) {
    return null;
  }
  return { phone, maskedLabel: formatMaskedPhone(phone), label };
}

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
    call: SiteCallAction | null;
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
