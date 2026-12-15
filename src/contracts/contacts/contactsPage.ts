/**
 * @file contacts route view model shared by Logic and templates.
 */

import type { ContactFormLabels } from "./contactFormLabels";
import type { ContactsHandoffAskCopy } from "./contactsHandoffAskCopy";
import type { ContactsMailDialogCopy } from "./contactsMailDialogCopy";
import type { ContactsHandoffCopy } from "./contactsHandoffCopy";
import type { PageHeroViewModel } from "../site/pageHero";

/** Public phone and its call button label (K2-1, K2-6). */
export type ContactsChannelsViewModel = {
  /** Public phone or null when unset. */
  phone: string | null;
  /** Public inquiry mailbox or null when unset (K3-1). */
  email: string | null;
  /** ContactButton label for kind call. */
  callButtonLabel: string;
};

/** Props for the contacts route template. */
export type ContactsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Public phone and call button label. */
  channels: ContactsChannelsViewModel;
  /** Form service category options. */
  serviceCategories: { value: string; label: string }[];
  /** Form field and validation copy. */
  form: ContactFormLabels;
  /** Link label for the plain-form calculator entry point. */
  quickEstimateLabelBg: string;
  /** Hand-off copy block for client read path (K5-2). */
  handoffCopy: ContactsHandoffCopy;
  /** Dialog copy when a saved calculation exists but the mark is missing (K4-1). */
  handoffAsk: ContactsHandoffAskCopy;
  /** Permission dialog copy shown before the inquiry mail opens (K3-1). */
  mailDialog: ContactsMailDialogCopy;
};
