/**
 * @file contacts route view model shared by Logic and templates.
 */

import type { ContactFormLabels } from "./contactFormLabels";
import type { ContactsHandoffCopy } from "./contactsHandoffCopy";
import type { PageHeroViewModel } from "../site/pageHero";

/** Public channels and labels for the details block (K2-1). */
export type ContactsChannelsViewModel = {
  /** Public email or null when unset. */
  email: string | null;
  /** Public phone or null when unset. */
  phone: string | null;
  /** Details block heading from content. */
  title: string;
  /** Label beside the phone line. */
  phoneLabel: string;
  /** Label beside the email line. */
  emailLabel: string;
  /** ContactButton label for kind call. */
  callButtonLabel: string;
  /** ContactButton label for kind mail. */
  mailButtonLabel: string;
  /** From site-meta description (K2-1). */
  serviceAreaLine: string;
};

/** Props for the contacts route template. */
export type ContactsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Public contact channels and labels. */
  channels: ContactsChannelsViewModel;
  /** Form service category options. */
  serviceCategories: { value: string; label: string }[];
  /** Form field and validation copy. */
  form: ContactFormLabels;
  /** Link label for the plain-form calculator entry point. */
  quickEstimateLabelBg: string;
  /** Hand-off copy block for client read path (K5-2). */
  handoffCopy: ContactsHandoffCopy;
};
