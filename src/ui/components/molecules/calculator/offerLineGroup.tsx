/**
 * @file collapsible offer line list group.
 */

import { useState, type ReactElement } from "react";
import type { EstimateLineViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import { Button } from "../../atoms/Button";
import { OfferLine } from "./OfferLine";

const OFFER_COLLAPSE_THRESHOLD = 6;

function visibleOfferLines(
  lines: EstimateLineViewModel[],
  expanded: boolean,
  finalMode: boolean,
): { lines: EstimateLineViewModel[]; hiddenCount: number } {
  if (finalMode || expanded || lines.length <= OFFER_COLLAPSE_THRESHOLD) {
    return { lines, hiddenCount: 0 };
  }
  const shown = OFFER_COLLAPSE_THRESHOLD - 1;
  return {
    lines: lines.slice(0, shown),
    hiddenCount: lines.length - shown,
  };
}

/**
 * Renders a titled offer line list with optional collapse.
 *
 * @param props - Line group metadata and badge labels.
 * @returns Group markup or null when empty.
 */
export function OfferLineGroup(props: {
  groupKey: string;
  titleBg: string;
  lines: EstimateLineViewModel[];
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  finalMode: boolean;
  showHeading: boolean;
}): ReactElement | null {
  const [expanded, setExpanded] = useState(false);
  if (props.lines.length === 0) {
    return null;
  }
  const sliced = visibleOfferLines(props.lines, expanded, props.finalMode);
  return (
    <>
      {props.showHeading ? (
        <h3 className="calculator-offer__group-title">
          <span>{props.titleBg}</span>
          {props.groupKey === "after" ? <span>({props.lines.length})</span> : null}
        </h3>
      ) : null}
      <ul className="calculator-offer__lines">
        {sliced.lines.map((line) => (
          <OfferLine key={line.id} line={line} badgeLabels={props.badgeLabels} />
        ))}
      </ul>
      {sliced.hiddenCount > 0 ? (
        <Button
          variant="text"
          type="button"
          className="calculator-offer__more"
          onClick={() => {
            setExpanded(true);
          }}
        >
          +{sliced.hiddenCount} {props.moreLinesSuffixBg}
        </Button>
      ) : null}
    </>
  );
}
