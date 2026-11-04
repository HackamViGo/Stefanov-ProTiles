/**
 * @file UI-LOGIC-DATA.md — contacts route view model.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../marketing/parsePagesData";
import { readPublicContactInfo } from "../inquiry/readPublicContact";
import { parseContactsJson } from "./contactsPageTypes";

/**
 * Builds the contacts page view model.
 */
export function loadContactsPage() {
  const pages = parsePagesData(readContentJson("content/pages.json"));
  const contacts = parseContactsJson(readContentJson("content/contacts.json"));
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
