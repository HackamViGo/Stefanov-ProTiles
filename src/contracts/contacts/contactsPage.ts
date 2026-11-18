/**
 * @file contacts route view model shared by Logic and templates.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { InquiryFormLabels } from "./inquiryFormLabels";
import type { ContactsHandoffViewModel } from "./contactsHandoff";
import type { PageHeroViewModel } from "../site/pageHero";

/** Props for the contacts route template. */
export type ContactsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Public contact channels and labels. */
  channels: {
    email: string | null;
    phone: string | null;
    title: string;
    phoneLabel: string;
    emailLabel: string;
  };
  /** Inquiry form service category options. */
  serviceCategories: { value: string; label: string }[];
  /** Inquiry form field and validation copy. */
  form: InquiryFormLabels;
  /** Link label for the plain-form calculator entry point. */
  quickEstimateLabelBg: string;
  /** Server-recomputed offer when calculator query params are valid. */
  handoff?: ContactsHandoffViewModel;
};
