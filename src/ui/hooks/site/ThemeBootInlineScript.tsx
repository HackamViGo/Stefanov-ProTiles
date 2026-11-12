/**
 * @file inline theme boot without React 19 client script warnings.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

"use client";

import type { ReactElement } from "react";
import { themeBootScript } from "./useThemeChoice";

/**
 * Runs theme boot before paint on the server; on the client uses a data-block
 * script type so React does not warn on remount.
 *
 * @returns Inline boot script element.
 */
export function ThemeBootInlineScript(): ReactElement {
  return (
    <script
      id="theme-boot"
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeBootScript }}
    />
  );
}
