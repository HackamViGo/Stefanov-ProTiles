/**
 * @file one about-us standard row with icon tile and copy.
 */

import type { ReactElement } from "react";
import type { AboutUsStandardItem as AboutUsStandardItemModel } from "@/contracts/about-us/aboutUsPage";
import { AboutUsStandardIcon } from "../../atoms/AboutUsStandardIcon";

/**
 * Renders one standard with a gold icon chip and title/body copy.
 *
 * @param props - Standard item from the about-us view model.
 */
export function AboutUsStandardItem(props: {
  item: AboutUsStandardItemModel;
}): ReactElement {
  return (
    <li className="about-us-story__standard">
      <span className="about-us-story__standard-icon" aria-hidden>
        <AboutUsStandardIcon icon={props.item.icon} />
      </span>
      <div className="about-us-story__standard-copy">
        <h3 className="about-us-story__standard-title">{props.item.title}</h3>
        <p>{props.item.body}</p>
      </div>
    </li>
  );
}
