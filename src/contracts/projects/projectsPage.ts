/**
 * @file projects route view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** Props for the projects route template. */
export type ProjectsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Copy when no projects are published. */
  emptyMessage: string;
};
