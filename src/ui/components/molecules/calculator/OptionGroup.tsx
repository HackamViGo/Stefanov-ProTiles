/**
 * @file calculator fieldset wrapper for options.
 */

import type { ReactElement, ReactNode } from "react";
import type { GroupViewModel } from "@/contracts/calculator/viewModels";

/**
 * Groups option cards with legend.
 *
 * @param props - Group metadata and children.
 */
export function OptionGroup(props: {
  group: GroupViewModel;
  questionBg: string;
  children: ReactNode;
}): ReactElement {
  const legend =
    props.group.titleBg !== undefined ? (
      <legend className="calculator-group__title">{props.group.titleBg}</legend>
    ) : (
      <legend className="sr-only">{props.questionBg}</legend>
    );
  const count = props.group.options.length;
  const thirds =
    count === 3 || count === 6 ? " calculator-options--thirds" : "";
  return (
    <fieldset className="calculator-group">
      {legend}
      <div
        className={`calculator-options${thirds}`}
        {...(props.group.mode === "exclusive" ? { role: "radiogroup" } : {})}
      >
        {props.children}
      </div>
    </fieldset>
  );
}
