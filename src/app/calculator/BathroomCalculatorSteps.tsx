/**
 * @file UI-LOGIC-DATA.md — bathroom calculator step panels.
 */
"use client";

import type { ReactElement } from "react";
import type {
  BathroomFlowAnswers,
  FlowChoiceOption,
} from "../../site/calculator/calculatorTypes";
import { CalculatorChoiceList } from "./CalculatorChoiceList";

type BathroomSummaryCopy = {
  titleBg: string;
  subtotalLabelBg: string;
  contactsHref: string;
  contactsButtonBg: string;
};

type EstimateDisplay = {
  lines: { code: string; labelBg: string; priceLabel: string }[];
  subtotalLabel: string;
  requiresQuotation: boolean;
  disclaimerBg: string;
};

export function BathroomFloorBandStep(props: {
  titleBg: string;
  choices: FlowChoiceOption[];
  selectedId: BathroomFlowAnswers["floorBandId"];
  onSelect: (id: BathroomFlowAnswers["floorBandId"]) => void;
}): ReactElement {
  return (
    <>
      <h2 className="calculator-step-title">{props.titleBg}</h2>
      <CalculatorChoiceList
        choices={props.choices}
        selectedId={props.selectedId}
        onSelect={(id) => {
          props.onSelect(id as BathroomFlowAnswers["floorBandId"]);
        }}
      />
    </>
  );
}

export function BathroomTilePackageStep(props: {
  titleBg: string;
  choices: FlowChoiceOption[];
  selectedId: BathroomFlowAnswers["tilePackageNote"];
  onSelect: (id: BathroomFlowAnswers["tilePackageNote"]) => void;
}): ReactElement {
  return (
    <>
      <h2 className="calculator-step-title">{props.titleBg}</h2>
      <CalculatorChoiceList
        choices={props.choices}
        selectedId={props.selectedId}
        onSelect={(id) => {
          props.onSelect(id as BathroomFlowAnswers["tilePackageNote"]);
        }}
      />
    </>
  );
}

export function BathroomSummaryStep(props: {
  summary: BathroomSummaryCopy;
  estimate: EstimateDisplay | null;
  restartLabel: string;
  onRestart: () => void;
}): ReactElement {
  return (
    <>
      <h2 className="calculator-step-title">{props.summary.titleBg}</h2>
      {props.estimate ? (
        <>
          <table className="calculator-estimate-table">
            <thead>
              <tr>
                <th scope="col">Позиция</th>
                <th scope="col">Труд</th>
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
          <p className="calculator-estimate-note">{props.estimate.disclaimerBg}</p>
          {props.estimate.requiresQuotation ? (
            <p className="calculator-estimate-flag">
              Част от позициите изискват оглед или индивидуална оферта.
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
