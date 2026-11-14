/**
 * @file inline theme boot without React 19 client script warnings.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

import type { ReactElement } from "react";
import { headers } from "next/headers";
import { themeBootScript } from "./useThemeChoice";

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
