/**
 * @file shared inner-page hero copy shape.
 */

/** Eyebrow, title, and lead for marketing inner pages. */
export type PageHeroViewModel = {
  /** Short label above the title. */
  eyebrow: string;
  /** Primary heading. */
  title: string;
  /** Supporting paragraph under the title. */
  lead: string;
  /** Optional gold italic brand line above the title text. */
  brand?: string;
};
