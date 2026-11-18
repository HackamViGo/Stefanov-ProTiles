/**
 * @file contacts route view model.
 */

import type { ContactsPageViewModel } from "../../contracts/contacts/contactsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { readPublicContactInfo } from "./readPublicContact";
import { parseContactsJson } from "./contactsPageTypes";
import { readContactsSearchParams } from "./readContactsSearchParams";
import { loadContactsHandoff } from "./loadContactsHandoff";

/**
 * Builds the contacts page view model.
 *
 * @param rawSearchParams - Route search params for calculator hand-off.
 * @returns Hero, channels, service categories, form copy, and optional offer.
 */
export function loadContactsPage(
  rawSearchParams: Record<string, string | string[] | undefined> = {},
): ContactsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const contacts = parseContactsJson(
    readContentJson("content/contacts/contacts.json"),
  );
  const channels = readPublicContactInfo();
  const params = readContactsSearchParams(rawSearchParams);
  const handoff = loadContactsHandoff(params, contacts.handoffCopy);
  return {
    hero: handoff !== undefined ? contacts.handoffCopy.hero : pages.contacts,
    channels: {
      ...channels,
      title: contacts.details.title,
      phoneLabel: contacts.details.phoneLabel,
      emailLabel: contacts.details.emailLabel,
    },
    serviceCategories: contacts.serviceCategories,
    form: contacts.form,
    quickEstimateLabelBg: contacts.handoffCopy.quickEstimateLabelBg,
    ...(handoff !== undefined ? { handoff } : {}),
  };
}
