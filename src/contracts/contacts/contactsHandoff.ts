/**
 * @file contacts calculator hand-off view models.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { BranchId } from "../calculator/flow";
import type { CalculatorDisplayLabels } from "../calculator/catalog";
import type { EstimateViewModel } from "../calculator/viewModels";
import type { PageHeroViewModel } from "../site/pageHero";

/** Parsed hand-off copy from `content/contacts/contacts.json`. */
export type ContactsHandoffCopy = {
  /** Hero when a calculator offer is attached. */
  hero: PageHeroViewModel;
  /** Attached-calculation badge. */
  badgeBg: string;
  /** Label above the large total on the offer card. */
  totalLabelBg: string;
  /** Details toggle template; `{count}` filled in Logic. */
  detailsToggleBg: string;
  /** Link label back to the calculator. */
  changeLabelBg: string;
  /** Hint under the service select when pre-filled. */
  serviceHintBg: string;
  /** Fallback link to `/calculator` when no hand-off. */
  quickEstimateLabelBg: string;
  /** Progress steps on the inquiry layout. */
  steps: { id: string; labelBg: string }[];
};

/** Server-built offer summary for `/contacts` with calculator params. */
export type ContactsHandoffViewModel = {
  /** Branch id from query params. */
  branchId: BranchId;
  /** Final-screen title for the branch flow. */
  branchTitleBg: string;
  /** Pre-selected service category value. */
  serviceCategory: string;
  /** Server-recomputed estimate lines and groups. */
  estimate: EstimateViewModel;
  /** Badge labels for priced lines in the offer panel. */
  badgeLabels: CalculatorDisplayLabels["badges"];
  /** Suffix for collapsed line controls. */
  moreLinesSuffixBg: string;
  /** Attached-calculation badge. */
  badgeBg: string;
  /** Label above the large total on the offer card. */
  totalLabelBg: string;
  /** Count-filled details toggle label. */
  detailsToggleBg: string;
  /** Link label back to the calculator. */
  changeLabelBg: string;
  /** Path to reopen the branch in the wizard. */
  changeHref: string;
  /** Hint under the service select. */
  serviceHintBg: string;
  /** Progress steps for the layout. */
  steps: { id: string; labelBg: string }[];
};
