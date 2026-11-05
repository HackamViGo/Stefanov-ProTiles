/**
 * @file UI-LOGIC-DATA.md — marketing route view models shared by Logic and templates.
 */

import type { PageHeroViewModel } from "./pageHero";

export type ServicesPageViewModel = {
  hero: PageHeroViewModel;
  items: {
    href: string;
    number: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
  }[];
};

export type ProjectsPageViewModel = {
  hero: PageHeroViewModel;
  emptyMessage: string;
};

export type AboutPageViewModel = {
  hero: PageHeroViewModel;
  sections: { id: string; title: string; paragraphs: string[] }[];
};

export type PrivacyPolicyPageViewModel = {
  hero: PageHeroViewModel;
  paragraphs: string[];
};

export type ContactsPageViewModel = {
  hero: PageHeroViewModel;
  channels: {
    email: string | null;
    phone: string | null;
    title: string;
    phoneLabel: string;
    emailLabel: string;
  };
  serviceCategories: { value: string; label: string }[];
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
