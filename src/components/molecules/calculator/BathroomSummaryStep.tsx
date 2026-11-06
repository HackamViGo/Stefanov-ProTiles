/**
 * @file bathroom calculator summary step.
 */
"use client";

import type { ReactElement } from "react";
import type { BathroomEstimateDisplay } from "../../../contracts/calculator/types";

type BathroomSummaryCopy = {
  titleBg: string;
  subtotalLabelBg: string;
  tableHeaderPositionBg: string;
  tableHeaderLaborBg: string;
  quotationNoticeBg: string;
  estimateLoadingBg: string;
  contactsHref: string;
  contactsButtonBg: string;
};

/**
 * Renders the bathroom estimate summary with restart and contact actions.
 *
 * @param props - Summary copy, estimate data, loading flag, restart label, and restart handler.
 */
export function BathroomSummaryStep(props: {
  summary: BathroomSummaryCopy;
  estimate: BathroomEstimateDisplay | null;
  estimateLoading: boolean;
  restartLabel: string;
  onRestart: () => void;
}): ReactElement {
  return (
    <>
      <h2 className="calculator-step-title">{props.summary.titleBg}</h2>
      {props.estimateLoading ? (
        <p className="calculator-estimate-note">
          {props.summary.estimateLoadingBg}
        </p>
      ) : null}
      {props.estimate ? (
        <>
          <table className="calculator-estimate-table">
            <thead>
              <tr>
                <th scope="col">{props.summary.tableHeaderPositionBg}</th>
                <th scope="col">{props.summary.tableHeaderLaborBg}</th>
              </tr>
            </thead>
            <tbody>
              {props.estimate.lines.map((line) => (
                <tr key={line.code}>
                  <td>{line.labelBg}</td>
                  <td>{line.priceLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="calculator-estimate-subtotal">
            {props.summary.subtotalLabelBg}: {props.estimate.subtotalLabel}
          </p>
          <p className="calculator-estimate-note">
            {props.estimate.disclaimerBg}
          </p>
          {props.estimate.requiresQuotation ? (
            <p className="calculator-estimate-flag">
              {props.summary.quotationNoticeBg}
            </p>
          ) : null}
        </>
      ) : null}
      <div className="calculator-step-actions">
        <a
          href={props.summary.contactsHref}
          className="button button--primary"
          data-cta="primary"
        >
          {props.summary.contactsButtonBg}
        </a>
        <button
          type="button"
          className="button button--secondary"
          onClick={props.onRestart}
        >
          {props.restartLabel}
        </button>
      </div>
    </>
  );
}
