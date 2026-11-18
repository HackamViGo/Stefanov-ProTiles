/**
 * @file offer line rows and collapsible line groups.
 */

import { Fragment, createElement, useState, type ReactElement } from "react";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type { EstimateLineViewModel } from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";
import { Button } from "../../atoms/Button";
import { offerLinesClassName, visibleOfferLines } from "./offerLineVisibility";

function OfferLine(props: {
  line: EstimateLineViewModel;
  badgeLabels: Record<"inspection" | "quotation" | "included" | "gift", string>;
}): ReactElement {
  const badge = props.line.badge;
  return createElement(
    "li",
    { className: "calculator-offer__line" },
    createElement(
      "span",
      { className: "calculator-offer__line-label" },
      props.line.labelBg,
    ),
    props.line.noteBg !== undefined
      ? createElement(
          "span",
          { className: "calculator-offer__line-note" },
          props.line.noteBg,
        )
      : null,
    createElement(
      "span",
      { className: "calculator-offer__line-price" },
      badge !== undefined
        ? createElement(Badge, {
            variant: badge,
            children: props.badgeLabels[badge],
          })
        : props.line.priceLabelBg,
    ),
  );
}

/** Props for one included or after-visit offer group. */
export type OfferLineGroupProps = {
  /** Group id (`included` or `after`). */
  groupKey: string;
  /** Static `<h3>` title from the flow. */
  titleBg: string;
  /** Accordion summary when counts are pre-filled. */
  summaryBg?: string;
  /** Lines belonging to this group. */
  lines: EstimateLineViewModel[];
  /** Badge labels for non-priced rows. */
  badgeLabels: CalculatorDisplayLabels["badges"];
  /** Suffix for “+N more” control. */
  moreLinesSuffixBg: string;
  /** Final screen skips collapse. */
  finalMode: boolean;
  /** Renders the static group heading. */
  showHeading: boolean;
  /** Static heading vs accordion `<details>`. */
  groupLayout: "static" | "accordion";
  /** Initial open state for accordion layout. */
  accordionOpen?: boolean;
};

function buildGroupLinesList(
  sliced: ReturnType<typeof visibleOfferLines>,
  finalMode: boolean,
  groupKey: string,
  badgeLabels: CalculatorDisplayLabels["badges"],
): ReactElement {
  return createElement(
    "ul",
    { className: offerLinesClassName(finalMode, groupKey) },
    ...sliced.lines.map((line) =>
      createElement(OfferLine, {
        key: line.id,
        line,
        badgeLabels,
      }),
    ),
  );
}

function buildMoreLinesButton(
  hiddenCount: number,
  moreLinesSuffixBg: string,
  onExpand: () => void,
): ReactElement | null {
  if (hiddenCount <= 0) {
    return null;
  }
  return createElement(Button, {
    variant: "text",
    type: "button",
    className: "calculator-offer__more",
    onClick: onExpand,
    children: `+${String(hiddenCount)} ${moreLinesSuffixBg}`,
  });
}

function renderAccordionOfferGroup(
  props: OfferLineGroupProps,
  linesList: ReactElement,
  moreButton: ReactElement | null,
): ReactElement {
  const summaryText = props.summaryBg ?? props.titleBg;
  return createElement(
    "details",
    {
      className: "calculator-offer__group",
      open: props.accordionOpen === true,
    },
    createElement(
      "summary",
      { className: "calculator-offer__group-title" },
      createElement("span", null, summaryText),
    ),
    linesList,
    moreButton,
  );
}

function renderStaticOfferGroup(
  props: OfferLineGroupProps,
  linesList: ReactElement,
  moreButton: ReactElement | null,
): ReactElement {
  return createElement(
    Fragment,
    null,
    props.showHeading
      ? createElement(
          "h3",
          { className: "calculator-offer__group-title" },
          createElement("span", null, props.titleBg),
          props.groupKey === "after"
            ? createElement("span", null, `(${String(props.lines.length)})`)
            : null,
        )
      : null,
    linesList,
    moreButton,
  );
}

/**
 * Renders one included or after-visit line group.
 *
 * @param props - Group copy, lines, and layout mode.
 * @returns Group markup or null when there are no lines.
 */
export function OfferLineGroup(
  props: OfferLineGroupProps,
): ReactElement | null {
  const [expanded, setExpanded] = useState(false);
  if (props.lines.length === 0) {
    return null;
  }
  const sliced = visibleOfferLines(props.lines, expanded, props.finalMode);
  const linesList = buildGroupLinesList(
    sliced,
    props.finalMode,
    props.groupKey,
    props.badgeLabels,
  );
  const moreButton = buildMoreLinesButton(
    sliced.hiddenCount,
    props.moreLinesSuffixBg,
    () => {
      setExpanded(true);
    },
  );
  if (props.groupLayout === "accordion") {
    return renderAccordionOfferGroup(props, linesList, moreButton);
  }
  return renderStaticOfferGroup(props, linesList, moreButton);
}
