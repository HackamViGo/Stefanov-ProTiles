/**
 * @file UI-LOGIC-DATA.md — calculator choice list for the client workspace.
 */
"use client";

import type { ReactElement } from "react";
import type { FlowChoiceOption } from "../../site/calculator/calculatorTypes";

export function CalculatorChoiceList(props: {
  choices: FlowChoiceOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}): ReactElement {
  return (
    <ul className="calculator-choice-list">
      {props.choices.map((choice) => {
        const selected = choice.id === props.selectedId;
        return (
          <li key={choice.id}>
            <button
              type="button"
              className={`calculator-choice${selected ? " calculator-choice--selected" : ""}`}
              disabled={props.disabled}
              aria-pressed={selected}
              onClick={() => {
                props.onSelect(choice.id);
              }}
            >
              <span className="calculator-choice__title">{choice.titleBg}</span>
              {choice.descriptionBg ? (
                <span className="calculator-choice__description">
                  {choice.descriptionBg}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
