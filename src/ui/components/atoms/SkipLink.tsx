/**
 * @file hidden until focus, then leads to main.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders the skip link.
 *
 * @param props - Link text.
 * @returns Focusable skip link to the main content landmark.
 */
export function SkipLink(props: { children: ReactNode }): ReactElement {
  return (
    <a className="skip-link" href="#main">
      {props.children}
    </a>
  );
}
