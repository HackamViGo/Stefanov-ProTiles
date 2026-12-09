/**
 * @file contacts route view model (K1-1, K2-1).
 */

import type { ContactsPageViewModel } from "../../contracts/contacts/contactsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { loadSiteMeta } from "../site/loadSiteMeta";
import { readPublicContactInfo } from "./readPublicContact";
import { parseContactsJson } from "./parseContactsJson";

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
  const serviceAreaLine = loadSiteMeta().description;
  return {
    hero: pages.contacts,
    channels: {
      ...channels,
      title: contacts.details.title,
      phoneLabel: contacts.details.phoneLabel,
      emailLabel: contacts.details.emailLabel,
      callButtonLabel: contacts.details.callButtonLabel,
      mailButtonLabel: contacts.details.mailButtonLabel,
      serviceAreaLine,
    },
    serviceCategories: contacts.serviceCategories,
    form: contacts.form,
    quickEstimateLabelBg: contacts.handoffCopy.quickEstimateLabelBg,
    handoffCopy: contacts.handoffCopy,
  };
}
