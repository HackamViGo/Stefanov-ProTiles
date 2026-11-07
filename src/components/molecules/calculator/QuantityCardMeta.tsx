/**
 * @file optional hint and badge rows on calculator option cards.
 */

import type { ReactElement } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";

/**
 * Renders price hint and badge metadata for an option.
 *
 * @param props - Option view model.
 * @returns Meta row or null when no hint or badge.
 */
export function QuantityCardMeta(props: {
  option: OptionViewModel;
}): ReactElement | null {
  if (
    props.option.priceHintBg === undefined &&
    props.option.badge === undefined
  ) {
    return null;
  }
  return (
    <>
      {props.option.priceHintBg !== undefined ? (
        <span className="calculator-option__meta">
          <span className="calculator-option__hint">
            {props.option.priceHintBg}
          </span>
        </span>
      ) : null}
      {props.option.badge !== undefined ? (
        <span className="calculator-option__meta">
          <Badge variant={props.option.badge}>
            {props.option.badgeLabelBg ?? props.option.badge}
          </Badge>
        </span>
      ) : null}
    </>
  );
}
