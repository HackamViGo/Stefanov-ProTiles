/**
 * @file shared option card title and meta row.
 */

import type { ReactElement } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";

/**
 * Title, description, price hint, and badge for choice/toggle cards.
 *
 * @param props - Option view model row.
 */
export function OptionCardMain(props: { option: OptionViewModel }): ReactElement {
  const { option } = props;
  return (
    <span className="calculator-option__main">
      <span className="calculator-option__title">{option.titleBg}</span>
      {option.descriptionBg !== undefined ? (
        <span className="calculator-option__description">{option.descriptionBg}</span>
      ) : null}
      {(option.priceHintBg !== undefined || option.badge !== undefined) && (
        <span className="calculator-option__meta">
          {option.priceHintBg !== undefined ? (
            <span className="calculator-option__hint">{option.priceHintBg}</span>
          ) : null}
          {option.badge !== undefined ? (
            <Badge variant={option.badge}>
              {option.badgeLabelBg ?? option.badge}
            </Badge>
          ) : null}
        </span>
      )}
    </span>
  );
}
