/**
 * @file calculator entry category grid.
 */

import type { ReactElement } from "react";
import type { CalculatorCategoryCard } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { Button } from "../../atoms/Button";
import { CategoryIcon } from "./CategoryIcon";

/**
 * Four category cards on the calculator landing step.
 *
 * @param props - Categories and selection handler.
 */
export function CalculatorCategoryPicker(props: {
  labelBg: string;
  durationBg: string;
  categories: CalculatorCategoryCard[];
  onChoose: (branch: BranchId) => void;
}): ReactElement {
  return (
    <div className="calculator-picker">
      <p className="calculator-picker__label">{props.labelBg}</p>
      <p className="calculator-picker__duration">{props.durationBg}</p>
      <div className="calculator-category-grid">
        {props.categories.map((category) => (
          <Button
            key={category.id}
            variant="secondary"
            className={`calculator-category${
              category.enabled ? "" : " calculator-category--disabled"
            }`}
            disabled={!category.enabled}
            onClick={() => {
              if (!category.enabled) {
                return;
              }
              props.onChoose(category.id);
            }}
          >
            <CategoryIcon name={category.id} />
            <span className="calculator-category__title">
              {category.titleBg}
            </span>
            <span className="calculator-category__description">
              {category.descriptionBg}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
