/**
 * @file one about-us standard row with icon tile and copy.
 */

import type { ReactElement } from "react";
import type { AboutUsStandardItem as StandardItem } from "@/contracts/about-us/aboutUsPage";
import { AboutUsStandardIcon } from "../../atoms/AboutUsStandardIcon";

/** Props for {@link AboutUsStandardItem}. */
export type AboutUsStandardItemProps = {
  /** One standards row from the about-us view model. */
  item: StandardItem;
};

/**
 * Renders one standard with a gold icon chip and title/body copy.
 *
 * @param props - Standard item from the about-us view model.
 */
export function AboutUsStandardItem(
  props: AboutUsStandardItemProps,
): ReactElement {
  const { icon, title, body } = props.item;

  return (
    <li className="about-us-story__standard">
      <span className="about-us-story__standard-icon" aria-hidden>
        <AboutUsStandardIcon icon={icon} />
      </span>
      <div className="about-us-story__standard-copy">
        <h3 className="about-us-story__standard-title">{title}</h3>
        <p>{body}</p>
      </div>
    </li>
  );
}
