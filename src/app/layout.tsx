/** @file the document shell, type, theme boot, and site chrome. */
import type { ReactElement, ReactNode } from "react";
import type { Metadata } from "next";
import { SiteShellTemplate } from "@/ui/components/templates/site/SiteShellTemplate";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";
import { buildRootLayoutMetadata } from "@/logic/site/loadSiteMeta";
import {
  siteDocumentFontClassName,
  ThemeBootInlineScript,
} from "@/ui/hooks/site/ThemeBootInlineScript";
import "@/ui/CSS/globals.css";
export const metadata: Metadata = buildRootLayoutMetadata();
/**
 * Wraps every page with fonts, theme boot, header, main, and footer.
 *
 * @param props - Root layout children.
 */
export default function RootLayout(props: {
  children: ReactNode;
}): ReactElement {
  const { header, footer } = loadSiteChrome();
  return (
    <html
      lang="bg"
      className={siteDocumentFontClassName()}
      data-theme="light"
      data-theme-choice="system"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <ThemeBootInlineScript />
      </head>
      <body>
        <SiteShellTemplate header={header} footer={footer}>
          {props.children}
        </SiteShellTemplate>
      </body>
    </html>
  );
}
