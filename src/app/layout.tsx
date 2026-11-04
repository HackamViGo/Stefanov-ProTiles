/**
 * @file DESIGN-SYSTEM.md — the document shell, type, and theme boot.
 */

import type { ReactElement, ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { themeBootScript } from "../theme/themeChoice";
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

export const metadata: Metadata = {
  title: {
    default: "Stefanov ProTiles",
    template: "%s · Stefanov ProTiles",
  },
  description: "Облицовки във Варна и на 20 км около града.",
};

/**
 * Wraps every page with the typefaces and the theme boot script.
 *
 * @param props - The active page.
 * @returns The document shell.
 */
export default function RootLayout(props: {
  children: ReactNode;
}): ReactElement {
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
        {props.children}
      </body>
    </html>
  );
}
