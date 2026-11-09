/**
 * @file marketing route view models shared by Logic and templates.
 */

import type { PageHeroViewModel } from "./pageHero";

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

/** Props for the projects route template. */
export type ProjectsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Copy when no projects are published. */
  emptyMessage: string;
};

/** Props for the about-us route template. */
export type AboutUsPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Body sections with paragraphs. */
  sections: { id: string; title: string; paragraphs: string[] }[];
};

/** Props for the privacy policy route template. */
export type PrivacyPolicyPageViewModel = {
  /** Page hero copy. */
  hero: PageHeroViewModel;
  /** Policy paragraphs in order. */
  paragraphs: string[];
};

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
