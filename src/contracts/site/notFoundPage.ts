/**
 * @file view model for the global not-found page.
 */

/** Copy and navigation for HTTP 404. */
export type NotFoundPageViewModel = {
  /** Heading shown on the not-found page. */
  title: string;
  /** Body copy explaining the missing page. */
  message: string;
  /** CTA label for the home link. */
  homeLabel: string;
  /** Canonical home URL (usually `/`). */
  homeHref: string;
};
