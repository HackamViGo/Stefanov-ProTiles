/**
 * @file DESIGN-SYSTEM.md — hidden until focus, then leads to main.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders the skip link.
 *
 * @param props - Link text.
 * @returns The skip link atom.
 */
export function SkipLink(props: { children: ReactNode }): ReactElement {
  return (
    <a className="skip-link" href="#main">
      {props.children}
    </a>
  );
}
