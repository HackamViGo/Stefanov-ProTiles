/**
 * @file three-line menu icon for the mobile header button.
 */

import type { ReactElement } from "react";

/**
 * Renders the three-line menu glyph.
 */
export function MenuIcon(): ReactElement {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
