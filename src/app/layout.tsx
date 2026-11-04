/**
 * @file ARCHITECTURE.md — the document shell, type, theme boot, and site chrome.
 */

import type { ReactElement, ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { SiteShellTemplate } from "../components/templates/SiteShellTemplate";
import { loadSiteChrome } from "../site/chrome/loadSiteChrome";
import { loadSiteMeta } from "../site/chrome/loadSiteMeta";
import { themeBootScript } from "../hooks/useThemeChoice";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const siteMeta = loadSiteMeta();

export const metadata: Metadata = {
  title: {
    default: "Stefanov ProTiles",
    template: "%s · Stefanov ProTiles",
  },
  description: siteMeta.description,
};

/**
 * Wraps every page with fonts, theme boot, header, main, and footer.
 * {@link loadSiteChrome}
 *
 * @param props - The active page.
 * @returns The document shell.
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
      <body>
        <Script
          id="theme-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeBootScript }}
        />
        <SiteShellTemplate header={chrome.header} footer={chrome.footer}>
          {props.children}
        </SiteShellTemplate>
      </body>
    </html>
  );
}
