/**
 * @file contacts route view model (K1-1, K2-1).
 */

import type { ContactsPageViewModel } from "../../contracts/contacts/contactsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { readPublicContactInfo } from "../shared/readPublicContact";
import { parseContactsJson } from "./parseContactsJson";

/**
 * Builds the contacts page view model.
 *
 * @returns Hero, phone channel, service categories, and form copy.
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
      callButtonLabel: contacts.details.callButtonLabel,
    },
    serviceCategories: contacts.serviceCategories,
    form: contacts.form,
    quickEstimateLabelBg: contacts.handoffCopy.quickEstimateLabelBg,
    handoffCopy: contacts.handoffCopy,
    handoffAsk: contacts.handoffAsk,
    mailDialog: contacts.mailDialog,
  };
}
