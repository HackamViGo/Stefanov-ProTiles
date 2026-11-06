/**
 * @file contacts route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ContactsPageTemplate } from "../../components/templates/ContactsPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadContactsPage } from "../../site/marketing/loadContactsPage";

/** Supplies the document title for the contacts page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("contacts") };
}

/**
 * Renders the contacts page.
 */
export default function ContactsPage(): ReactElement {
  return <ContactsPageTemplate {...loadContactsPage()} />;
}
