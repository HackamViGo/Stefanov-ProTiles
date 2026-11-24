/**
 * @file inline theme boot without React 19 client script warnings.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

import type { ReactElement } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import { headers } from "next/headers";
import { themeBootScript } from "./useThemeChoice";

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

/**
 * Returns the combined `className` for root `html` font variables.
 *
 * @returns Space-separated CSS variable class names.
 */
export function siteDocumentFontClassName(): string {
  return `${inter.variable} ${playfair.variable}`;
}

/**
 * Runs theme boot before paint so the first frame matches stored preference.
 * Reads the per-request CSP nonce so the inline script is allowed under strict CSP.
 *
 * @returns Inline boot script element with a matching nonce attribute.
 */
export async function ThemeBootInlineScript(): Promise<ReactElement> {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <script
      id="theme-boot"
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeBootScript }}
    />
  );
}
