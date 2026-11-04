/**
 * @file ARCHITECTURE.md — global header, main slot, and footer.
 */

import type { ReactElement, ReactNode } from "react";
import { SiteFooter } from "../organisms/layout/SiteFooter";
import { SiteHeader } from "../organisms/layout/SiteHeader";
import type { ThemeChoice } from "../../hooks/useThemeChoice";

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
    skipToContent: string;
    mainNavLabel: string;
    mobileNavLabel: string;
    brandOpenMenu: string;
    brandCloseMenu: string;
    theme: {
      menuLabel: string;
      choiceLabel: string;
      options: { id: ThemeChoice; label: string }[];
    };
  };
  footer: {
    sentence: string;
    links: { href: string; label: string }[];
    year: string;
    navLabel: string;
  };
  children: ReactNode;
}): ReactElement {
  return (
    <>
      <SiteHeader {...props.header} />
      <main id="main">{props.children}</main>
      <SiteFooter {...props.footer} />
    </>
  );
}
