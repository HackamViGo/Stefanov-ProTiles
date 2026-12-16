/**
 * @file category icon for calculator v2 hub tiles.
 */

import type { ReactElement } from "react";

/** Site icon places used by the hub tiles (C3-13). */
export type BranchIconPlace =
  "calc-bathroom" | "calc-interior" | "calc-exterior" | "calc-stairs";

/**
 * Renders a hub category icon from the site icon set.
 *
 * @param props - Which icon place to show.
 */
export function BranchIcon(props: { icon: BranchIconPlace }): ReactElement {
  return (
    <span
      className={`site-icon site-icon--${props.icon} calculator-category__icon`}
      aria-hidden="true"
    />
  );
}
