/**
 * @file hand-off copy block in contacts.json (K5-2); payload wiring is later (K4).
 */

import type { PageHeroViewModel } from "../site/pageHero";

/** `handoff` object in content/contacts/contacts.json. */
export type ContactsHandoffCopy = {
  /** Alternate hero when a hand-off is active (K4). */
  hero: PageHeroViewModel;
  /** Summary badge text. */
  badgeBg: string;
  /** Total row label. */
  totalLabelBg: string;
  /** Mobile details toggle pattern with `{count}`. */
  detailsToggleBg: string;
  /** Mobile summary bar details toggle (K4-4); no line count. */
  mobileDetailsToggleBg: string;
  /** Link to change the calculation. */
  changeLabelBg: string;
  /** Hint under a calculator-preselected service. */
  serviceHintBg: string;
  /** Plain-form link into the calculator hub. */
  quickEstimateLabelBg: string;
  /** Stepper labels. */
  steps: { id: string; labelBg: string }[];
};
