/**
 * @file DESIGN-SYSTEM.md — quiet bordered note.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders a muted note panel.
 *
 * @param props - Note text.
 * @returns The panel atom.
 */
export function Panel(props: { children: ReactNode }): ReactElement {
  return <div className="muted-note">{props.children}</div>;
}
