/**
 * @file the document shell, type, theme boot, and site chrome.
 */

import type { ReactElement, ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteShellTemplate } from "@/ui/components/templates/site/SiteShellTemplate";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";
import { loadSiteMeta } from "@/logic/site/loadSiteMeta";
import { ThemeBootInlineScript } from "@/ui/hooks/site/ThemeBootInlineScript";
import "@/ui/CSS/globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const siteMeta = loadSiteMeta();

export const metadata: Metadata = {
  title: {
    default: siteMeta.siteName,
    template: `%s${siteMeta.titleSeparator}${siteMeta.siteName}`,
  },
  description: siteMeta.description,
};

/**
 * Wraps every page with fonts, theme boot, header, main, and footer.
 * Theme boot reads the CSP nonce (dynamic rendering — ADR-0005).
 * {@link loadSiteChrome}
 *
 * @param props - Root layout children, metadata, and HTML shell props.
 * @returns Site chrome wrapping every route with fonts, theme, and skip link.
 */
export default function RootLayout(props: {
  children: ReactNode;
}): ReactElement {
  const chrome = loadSiteChrome();
  return (
    <html
      lang="bg"
      className={`${inter.variable} ${playfair.variable}`}
      data-theme="light"
      data-theme-choice="system"
      suppressHydrationWarning
    >
      <head>
        <ThemeBootInlineScript />
      </head>
      <body>
        <SiteShellTemplate header={chrome.header} footer={chrome.footer}>
          {props.children}
        </SiteShellTemplate>
      </body>
    </html>
  );
}
