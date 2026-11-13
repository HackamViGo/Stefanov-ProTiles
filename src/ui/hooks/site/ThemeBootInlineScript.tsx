/**
 * @file inline theme boot without React 19 client script warnings.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

import type { ReactElement } from "react";
import { themeBootScript } from "./useThemeChoice";

/**
 * Runs theme boot before paint so the first frame matches stored preference.
 *
 * @returns Inline boot script element.
 */
export function ThemeBootInlineScript(): ReactElement {
  return (
    <script
      id="theme-boot"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeBootScript }}
    />
  );
}
