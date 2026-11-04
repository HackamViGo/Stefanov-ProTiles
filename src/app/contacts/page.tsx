/**
 * @file UI-LOGIC-DATA.md — contacts route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ContactsPageTemplate } from "../../components/templates/ContactsPageTemplate";
import { loadContactsPage } from "../../site/marketing/loadContactsPage";

export const metadata: Metadata = {
  title: "Контакти",
};

/**
 * Renders the contacts page.
 * {@link loadContactsPage}
 *
 * @returns The filled contacts template.
 */
export default function ContactsPage(): ReactElement {
  return <ContactsPageTemplate {...loadContactsPage()} />;
}
