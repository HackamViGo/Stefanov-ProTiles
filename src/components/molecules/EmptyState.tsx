/**
 * @file DESIGN-SYSTEM.md — empty-state note for list pages.
 */

import type { ReactElement, ReactNode } from "react";
import { Panel } from "../atoms/Panel";

/**
 * Renders an empty-state message inside a panel.
 *
 * @param props - Message content.
 * @returns The empty-state molecule.
 */
export function EmptyState(props: { children: ReactNode }): ReactElement {
  return <Panel>{props.children}</Panel>;
}
