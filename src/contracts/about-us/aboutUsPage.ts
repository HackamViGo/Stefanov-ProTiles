/**
 * @file about-us route view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** Standard row icon ids mapped to UI assets. */
export type AboutUsStandardIconId = "schedule" | "substrate" | "silicone";

/** One trust standard with icon, title, and body copy. */
export type AboutUsStandardItem = {
  /** Standard row icon id. */
  icon: AboutUsStandardIconId;
  /** Bold standard heading. */
  title: string;
  /** Supporting paragraph under the heading. */
  body: string;
};

/** Props for the about-us route template. */
export type AboutUsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Public URL for the story column photo. */
  storyImageSrc: string;
  /** Accessible description for the story photo. */
  storyImageAlt: string;
  /** Who we are block title and paragraphs. */
  whoWeAre: { title: string; paragraphs: string[] };
  /** Mission block title and paragraphs. */
  mission: { title: string; paragraphs: string[] };
  /** Standards section title and item list. */
  standards: { title: string; items: AboutUsStandardItem[] };
  /** Closing quote under the story photo. */
  quote: string;
};
