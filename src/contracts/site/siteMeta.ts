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

/** Title and description of one service detail page. */
export type SiteServiceDetailMeta = {
  /** Document title, without the site name. */
  title: string;
  /** Meta description. */
  description: string;
};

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
  /** Absolute public origin, no trailing slash (C15-9). */
  siteUrl: string;
  /** Default meta description. */
  description: string;
  /** Separator between title segments. */
  titleSeparator: string;
  /** Brand lockup shared with chrome. */
  brandLockup: SiteBrandLockup;
  /** Document title per route key. */
  documentTitles: Record<SiteDocumentTitleKey, string>;
  /** Meta description per route key. */
  documentDescriptions: Record<SiteDocumentTitleKey, string>;
  /**
   * Title and description per internal service slug. Typed by string because
   * importing `ServiceDetailSlug` would make a contract import cycle; the
   * parser checks every slug is present.
   */
  serviceDetails: Record<string, SiteServiceDetailMeta>;
};
