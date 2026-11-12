/**
 * @file quiet bordered note.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders a muted note panel.
 *
 * @param props - Note text.
 * @returns Bordered surface for short notes and callouts.
 */
export function Panel(props: { children: ReactNode }): ReactElement {
  return <div className="muted-note">{props.children}</div>;
}
