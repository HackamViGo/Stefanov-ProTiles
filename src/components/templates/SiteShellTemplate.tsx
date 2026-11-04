/**
 * @file ARCHITECTURE.md — global header, main slot, and footer.
 */

import type { ReactElement, ReactNode } from "react";
import { SiteFooter } from "../organisms/layout/SiteFooter";
import { SiteHeader } from "../organisms/layout/SiteHeader";

/**
 * Arranges the site shell around page content.
 *
 * @param props - Chrome copy and the active page.
 * @returns The site shell template.
 */
export function SiteShellTemplate(props: {
  header: {
    links: { href: string; label: string }[];
    contactLabel: string;
    contactHref: string;
  };
  footer: {
    sentence: string;
    links: { href: string; label: string }[];
    year: string;
  };
  children: ReactNode;
}): ReactElement {
  return (
    <>
      <SiteHeader
        links={props.header.links}
        contactLabel={props.header.contactLabel}
        contactHref={props.header.contactHref}
      />
      <main id="main">{props.children}</main>
      <SiteFooter
        sentence={props.footer.sentence}
        links={props.footer.links}
        year={props.footer.year}
      />
    </>
  );
}
