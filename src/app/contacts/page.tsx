/**
 * @file contacts route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ContactsPageTemplate } from "@/ui/components/templates/contacts/ContactsPageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";

/** Supplies the document title for the contacts page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("contacts") };
}

type ContactsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Renders the contacts page.
 *
 * @param props - Next.js route props including search params.
 */
export default async function ContactsPage(
  props: ContactsPageProps,
): Promise<ReactElement> {
  const searchParams = await props.searchParams;
  return <ContactsPageTemplate {...loadContactsPage(searchParams)} />;
}
