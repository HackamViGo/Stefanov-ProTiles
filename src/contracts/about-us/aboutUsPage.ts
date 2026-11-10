/**
 * @file about-us route view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** Props for the about-us route template. */
export type AboutUsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Body sections with paragraphs. */
  sections: { id: string; title: string; paragraphs: string[] }[];
};
