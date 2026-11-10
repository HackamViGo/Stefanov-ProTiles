/**
 * @file global header, main slot, and footer.
 */

import type { ReactElement, ReactNode } from "react";
import type { SiteChromeViewModel } from "@/contracts/site/siteChrome";
import { SiteFooter } from "../../organisms/site/SiteFooter";
import { SiteHeader } from "../../organisms/site/SiteHeader";

/**
 * Arranges the site shell around page content.
 *
 * @param props - Site chrome view model and main content slot.
 */
export function SiteShellTemplate(
  props: SiteChromeViewModel & { children: ReactNode },
): ReactElement {
  return (
    <>
      <SiteHeader {...props.header} />
      <main id="main">{props.children}</main>
      <SiteFooter {...props.footer} />
    </>
  );
}
