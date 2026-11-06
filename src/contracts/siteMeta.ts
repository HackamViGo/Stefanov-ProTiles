/**
 * @file document titles and site description for metadata.
 */

/** Route key for per-page document titles in site meta. */
export type SiteDocumentTitleKey =
  | "home"
  | "services"
  | "projects"
  | "about-us"
  | "privacy-policy"
  | "price-list"
  | "contacts"
  | "calculator";

/** Brand name and tagline for header and footer lockups. */
export type SiteBrandLockup = {
  /** Primary brand name line. */
  nameLine: string;
  /** Tagline under the name. */
  tagline: string;
  /** Prefix for screen-reader brand labels. */
  ariaPrefix: string;
};

/** Site-wide metadata for layout and SEO. */
export type SiteMetaViewModel = {
  /** Public site name. */
  siteName: string;
  /** Default meta description. */
  description: string;
  /** Separator between title segments. */
  titleSeparator: string;
  /** Brand lockup shared with chrome. */
  brandLockup: SiteBrandLockup;
  /** Document title per route key. */
  documentTitles: Record<SiteDocumentTitleKey, string>;
};
