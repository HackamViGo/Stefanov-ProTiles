/**
 * @file contacts route view model shared by Logic and templates.
 */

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
  form: {
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    serviceLabel: string;
    locationLabel: string;
    messageLabel: string;
    consentLabel: string;
    submitLabel: string;
    submittingLabel: string;
    servicePlaceholder: string;
    successMessage: string;
    notConfiguredMessage: string;
    requiredError: string;
    consentError: string;
  };
};
