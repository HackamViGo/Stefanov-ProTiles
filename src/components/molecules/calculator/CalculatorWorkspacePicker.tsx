/**
 * @file branch picker column on calculator entry.
 */

import type { ReactElement } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { Button } from "../../atoms/Button";
import { CalculatorCategoryPicker } from "./CalculatorCategoryPicker";

/**
 * Category picker and free-visit footnote.
 *
 * @param props - Page copy and branch selection handler.
 */
export function CalculatorWorkspacePicker(props: {
  copy: CalculatorPageViewModel["copy"];
  onChoose: (branch: BranchId) => void;
}): ReactElement {
  return (
    <>
      <CalculatorCategoryPicker
        labelBg={props.copy.pickerLabelBg}
        durationBg={props.copy.pickerDurationBg}
        categories={props.copy.categories}
        onChoose={props.onChoose}
      />
      <p className="calculator-picker__footnote">
        <Button variant="text" href={props.copy.freeVisitHref}>
          {props.copy.freeVisitLabelBg}
        </Button>
      </p>
    </>
  );
}
