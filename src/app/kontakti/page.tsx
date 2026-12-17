/**
 * @file contacts route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ContactsPageTemplate } from "@/ui/components/templates/contacts/ContactsPageTemplate";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadLocalBusinessJsonLd } from "@/logic/site/buildLocalBusinessJsonLd";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";

/** Runtime env supplies public contact channels (K2-1). */
export const dynamic = "force-dynamic";

/** Supplies the document title for the contacts page in site chrome. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("contacts", SITE_PATHS.contacts);
}

/**
 * Renders the contacts page.
 */
export default function ContactsPage(): ReactElement {
  return (
    <ContactsPageTemplate
      {...loadContactsPage()}
      jsonLd={loadLocalBusinessJsonLd()}
    />
  );
}
