/**
 * @file UI-LOGIC-DATA.md — document titles and site description for metadata.
 */

export type SiteDocumentTitleKey =
  | "home"
  | "services"
  | "projects"
  | "about-us"
  | "privacy-policy"
  | "price-list"
  | "contacts"
  | "calculator";

export type SiteBrandLockup = {
  nameLine: string;
  tagline: string;
  ariaPrefix: string;
};

export type SiteMetaViewModel = {
  siteName: string;
  description: string;
  titleSeparator: string;
  brandLockup: SiteBrandLockup;
  documentTitles: Record<SiteDocumentTitleKey, string>;
};
