/**
 * @file gold standard icons for the about-us story.
 */

import Image from "next/image";
import type { ReactElement } from "react";
import type { AboutUsStandardIconId } from "@/contracts/about-us/aboutUsPage";

const RASTER_SRC: Record<Exclude<AboutUsStandardIconId, "schedule">, string> = {
  substrate: "/media/about-us/spirit-level.png",
  silicone: "/media/about-us/caulk-gun.png",
};

function ScheduleClockIcon(): ReactElement {
  return (
    <svg
      className="about-us-standard-icon__svg"
      viewBox="0 0 48 48"
      aria-hidden
      focusable="false"
    >
      <circle
        cx="24"
        cy="24"
        r="19"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
      />
      <path
        d="M24 11v14l8 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Renders a schedule, substrate, or silicone icon for a standard row.
 *
 * @param props - Which standard icon to show.
 */
export function AboutUsStandardIcon(props: {
  icon: AboutUsStandardIconId;
}): ReactElement {
  if (props.icon === "schedule") {
    return <ScheduleClockIcon />;
  }
  return (
    <Image
      className="about-us-standard-icon__img"
      src={RASTER_SRC[props.icon]}
      alt=""
      width={40}
      height={40}
    />
  );
}
