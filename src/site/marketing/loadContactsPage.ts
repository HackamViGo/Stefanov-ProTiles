/**
 * @file contacts route view model.
 */

import type { ContactsPageViewModel } from "../../contracts/marketingPages";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../marketing/parsePagesData";
import { readPublicContactInfo } from "../inquiry/readPublicContact";
import { parseContactsJson } from "./contactsPageTypes";

/**
 * Builds the contacts page view model.
 *
 * @returns Hero, channels, service categories, and form copy.
 */
export function loadContactsPage(): ContactsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const contacts = parseContactsJson(
    readContentJson("content/contacts/contacts.json"),
  );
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
