/**
 * @file option cards inside one calculator step group.
 */

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import { ChoiceCard } from "./ChoiceCard";
import { QuantityCard } from "./QuantityCard";
import { ToggleCard } from "./ToggleCard";

/**
 * Maps one option group to choice, toggle, or quantity cards.
 *
 * @param props - Group model, answers, and change handlers.
 */
export function CalculatorStepOptionCards(props: {
  group: FlowViewModel["steps"][number]["groups"][number];
  step: FlowViewModel["steps"][number];
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  quantityErrorBg: string;
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
  onQuantity: (optionId: string, value: string | null) => void;
}): ReactElement {
  return (
    <>
      {props.group.options.map((option) => {
        const selected = (props.answers.selected[props.group.id] ?? []).includes(
          option.id,
        );
        if (option.kind === "choice") {
          return (
            <ChoiceCard
              key={option.id}
              option={option}
              selected={selected}
              mode={props.step.advance === "auto" ? "action" : "radio"}
              onSelect={() => {
                props.onSelect(
                  props.group.id,
                  option.id,
                  props.group.mode === "exclusive",
                );
              }}
            />
          );
        }
        if (option.kind === "toggle") {
          return (
            <ToggleCard
              key={option.id}
              option={option}
              selected={selected}
              onToggle={() => {
                props.onSelect(
                  props.group.id,
                  option.id,
                  props.group.mode === "exclusive",
                );
              }}
            />
          );
        }
        return (
          <QuantityCard
            key={option.id}
            option={option}
            selected={selected}
            value={props.quantityValues[option.id] ?? ""}
            quantityErrorBg={props.quantityErrorBg}
            onChange={(value) => {
              props.onQuantity(option.id, value);
            }}
          />
        );
      })}
    </>
  );
}
