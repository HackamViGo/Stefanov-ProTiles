/**
 * @file standard icons for the about-us story.
 */

import type { ReactElement } from "react";
import type { AboutUsStandardIconId } from "@/contracts/about-us/aboutUsPage";

/**
 * Renders a schedule, substrate, or silicone icon for a standard row.
 *
 * @param props - Which standard icon to show.
 */
export function AboutUsStandardIcon(props: {
  icon: AboutUsStandardIconId;
}): ReactElement {
  return (
    <span
      className={`site-icon site-icon--about-${props.icon} about-us-standard-icon`}
      aria-hidden="true"
    />
  );
}
