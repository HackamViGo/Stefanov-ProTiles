/**
 * @file offer panel aside shell, footer, and layout props.
 */

import { createElement, type ReactElement, type ReactNode } from "react";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";
import {
  OfferLineGroup,
  type OfferLineGroupProps,
} from "./offerPanelGroupFragments";
import { offerPanelAsideClassName } from "./offerLineVisibility";
import { partitionOfferLines } from "./offerPanelPartitions";

type GroupLayout = "static" | "accordion";

type OfferPanelProps = {
  /** Live or final estimate view model. */
  estimate: EstimateViewModel;
  /** Badge labels for priced lines. */
  badgeLabels: CalculatorDisplayLabels["badges"];
  /** Suffix for collapsed “+N more” control. */
  moreLinesSuffixBg: string;
  /** Final screen layout (no question-screen header). */
  finalMode?: boolean;
  /**
   * Contacts hand-off sidebar: same content as final (no header) but without
   * the calculator `--final` 2-column grid that crushes lines in a narrow column.
   */
  embedded?: boolean;
  /** Slot inside the total footer. */
  footerActions?: ReactNode;
  /** Static headings vs `<details>` accordions. */
  groupLayout?: GroupLayout;
  /** Initial open state for accordion groups. */
  accordionOpen?: boolean;
  /** Count-filled accordion summaries. */
  toggleLabels?: { includedBg: string; afterBg: string };
  /** When false, hides total row and disclaimer. */
  showFooter?: boolean;
};

function OfferTotal(props: {
  totalLabel?: string;
  totalRowLabelBg: string;
  disclaimer: string;
  children?: ReactNode;
}): ReactElement {
  return createElement(
    "div",
    { className: "calculator-offer__footer" },
    props.totalLabel !== undefined
      ? createElement(
          "div",
          { className: "calculator-offer__total" },
          createElement(
            "span",
            { className: "calculator-offer__total-label" },
            props.totalRowLabelBg,
          ),
          createElement(
            "span",
            {
              className: "calculator-offer__total-value",
              "aria-live": "polite",
            },
            props.totalLabel,
          ),
        )
      : null,
    createElement(
      "p",
      { className: "calculator-offer__disclaimer" },
      props.disclaimer,
    ),
    props.children,
  );
}

function offerPanelGroupProps(
  props: OfferPanelProps,
  finalMode: boolean,
  groupLayout: GroupLayout,
): Pick<
  OfferLineGroupProps,
  | "badgeLabels"
  | "moreLinesSuffixBg"
  | "finalMode"
  | "groupLayout"
  | "accordionOpen"
> {
  return {
    badgeLabels: props.badgeLabels,
    moreLinesSuffixBg: props.moreLinesSuffixBg,
    finalMode,
    groupLayout,
    ...(props.accordionOpen !== undefined
      ? { accordionOpen: props.accordionOpen }
      : {}),
  };
}

function offerPanelBody(
  props: OfferPanelProps,
  finalMode: boolean,
): ReactElement {
  const { included, after, hasTotal } = partitionOfferLines(props.estimate);
  const groupLayout = props.groupLayout ?? "static";
  const groupBase = offerPanelGroupProps(props, finalMode, groupLayout);
  const includedSummary = props.toggleLabels?.includedBg;
  const afterSummary = props.toggleLabels?.afterBg;
  return createElement(
    "div",
    {
      className: "calculator-offer__body",
      ...(finalMode ? {} : { tabIndex: 0 }),
    },
    hasTotal || included.length > 0
      ? createElement(OfferLineGroup, {
          groupKey: "included",
          titleBg: props.estimate.includedGroupBg,
          ...(includedSummary !== undefined
            ? { summaryBg: includedSummary }
            : {}),
          lines: included,
          showHeading: true,
          ...groupBase,
        })
      : createElement(
          "p",
          { className: "calculator-offer__empty" },
          props.estimate.emptyOfferBg,
        ),
    createElement(OfferLineGroup, {
      groupKey: "after",
      titleBg: props.estimate.afterVisitGroupBg,
      ...(afterSummary !== undefined ? { summaryBg: afterSummary } : {}),
      lines: after,
      showHeading: after.length > 0,
      ...groupBase,
    }),
  );
}

/**
 * Sticky offer summary panel shell (header, groups, optional footer).
 *
 * @param props - Live estimate view model and display labels.
 * @returns Aside element for question or final screens.
 */
export function OfferPanelAside(props: OfferPanelProps): ReactElement {
  const embedded = props.embedded === true;
  const finalMode = props.finalMode === true || embedded;
  const showFooter = props.showFooter !== false;
  return createElement(
    "aside",
    {
      className: offerPanelAsideClassName({
        finalMode: props.finalMode === true,
        embedded,
      }),
      id: "calculator-offer-summary",
      ...(finalMode
        ? { "aria-label": props.estimate.offerTitleBg }
        : { "aria-labelledby": "calculator-offer-heading" }),
    },
    finalMode
      ? null
      : createElement(
          "div",
          { className: "calculator-offer__header" },
          createElement(
            "h2",
            {
              id: "calculator-offer-heading",
              className: "calculator-offer__title",
            },
            props.estimate.offerTitleBg,
          ),
        ),
    offerPanelBody(props, finalMode),
    showFooter
      ? createElement(OfferTotal, {
          totalRowLabelBg: props.estimate.totalRowLabelBg,
          disclaimer: props.estimate.disclaimerBg,
          ...(props.estimate.totalLabelBg !== undefined
            ? { totalLabel: props.estimate.totalLabelBg }
            : {}),
          children: props.footerActions,
        })
      : null,
  );
}
