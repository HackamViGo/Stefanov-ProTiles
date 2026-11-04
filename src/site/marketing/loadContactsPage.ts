/**
 * @file UI-LOGIC-DATA.md — contacts route view model.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../marketing/parsePagesData";
import { readPublicContactInfo } from "../inquiry/readPublicContact";

function parseContactsData(raw: unknown): {
  details: { title: string; phoneLabel: string; emailLabel: string };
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
    successMessage: string;
    notConfiguredMessage: string;
    requiredError: string;
    consentError: string;
  };
} {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("contacts.json must be a JSON object");
  }
  return raw as {
    details: { title: string; phoneLabel: string; emailLabel: string };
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
      successMessage: string;
      notConfiguredMessage: string;
      requiredError: string;
      consentError: string;
    };
  };
}

/**
 * Builds the contacts page view model.
 * {@link readContentJson} {@link parsePagesData} {@link readPublicContactInfo}
 *
 * @returns Hero, contact channels, and form copy.
 */
export function loadContactsPage() {
  const pages = parsePagesData(readContentJson("content/pages.json"));
  const contacts = parseContactsData(readContentJson("content/contacts.json"));
  const channels = readPublicContactInfo();
  return {
    hero: pages.contacts,
    channels: {
      ...channels,
      title: contacts.details.title,
      phoneLabel: contacts.details.phoneLabel,
      emailLabel: contacts.details.emailLabel,
    },
    serviceCategories: contacts.serviceCategories,
    form: contacts.form,
  };
}
