/**
 * @file UI-LOGIC-DATA.md — bathroom calculator choice steps.
 */
"use client";

import type { ReactElement } from "react";
import type {
  BathroomFlowAnswers,
  FlowChoiceOption,
} from "../../../contracts/calculator/types";
import { CalculatorChoiceList } from "./CalculatorChoiceList";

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
