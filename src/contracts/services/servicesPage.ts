/**
 * @file services route view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** Props for the services route template. */
export type ServicesPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Service cards for the grid. */
  items: {
    href: string;
    number: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
  }[];
};
