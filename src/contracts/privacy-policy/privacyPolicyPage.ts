/**
 * @file privacy policy route view model shared by Logic and templates.
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** Props for the privacy policy route template. */
export type PrivacyPolicyPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Policy paragraphs in order. */
  paragraphs: string[];
};
