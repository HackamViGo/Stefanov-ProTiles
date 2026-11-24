/** @file contacts route. */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ContactsPageTemplate } from "@/ui/components/templates/contacts/ContactsPageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";

/** Supplies the document title for the contacts page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("contacts") };
}

/**
 * Renders the contacts page.
 *
 * @param props - Route search params for calculator hand-off.
 */
export default async function ContactsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<ReactElement> {
  return (
    <ContactsPageTemplate {...loadContactsPage(await props.searchParams)} />
  );
}
