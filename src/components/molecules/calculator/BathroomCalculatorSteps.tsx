/**
 * @file bathroom calculator choice steps.
 */
"use client";

import type { ReactElement } from "react";
import type {
  BathroomFlowAnswers,
  FlowChoiceOption,
} from "../../../contracts/calculator/types";
import { CalculatorChoiceList } from "./CalculatorChoiceList";

/**
 * Renders the bathroom floor-band choice step.
 *
 * @param props - Step title, floor-band options, current selection, and select handler.
 */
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

/**
 * Renders the bathroom tile-package choice step.
 *
 * @param props - Step title, package options, current selection, and select handler.
 */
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
