/**
 * @file one row in the offer summary.
 */

import type { ReactElement } from "react";
import type { EstimateLineViewModel } from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";

/**
 * Renders a single offer line.
 *
 * @param props - Line view model and optional badge labels.
 */
export function OfferLine(props: {
  line: EstimateLineViewModel;
  badgeLabels: Record<"inspection" | "quotation" | "included" | "gift", string>;
}): ReactElement {
  const badge = props.line.badge;
  return (
    <li className="calculator-offer__line">
      <span className="calculator-offer__line-label">{props.line.labelBg}</span>
      {props.line.noteBg !== undefined ? (
        <span className="calculator-offer__line-note">{props.line.noteBg}</span>
      ) : null}
      <span className="calculator-offer__line-price">
        {badge !== undefined ? (
          <Badge variant={badge}>{props.badgeLabels[badge]}</Badge>
        ) : (
          props.line.priceLabelBg
        )}
      </span>
    </li>
  );
}
