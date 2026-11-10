/**
 * @file calculator entry category grid and free-visit footnote.
 */
"use client";

import { useState, type ReactElement } from "react";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { BranchId } from "@/contracts/calculator/flow";
import { Button } from "../../atoms/Button";

function CategoryIcon(props: {
  name: "bathroom" | "interior" | "exterior" | "staircase";
}): ReactElement {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={`calculator-category__icon calculator-category__icon--${props.name}`}
        aria-hidden
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- optional owner SVG; placeholder on error
    <img
      className="calculator-category__icon calculator-category__icon--asset"
      src={`/media/icons/${props.name}.svg`}
      alt=""
      aria-hidden
      width={48}
      height={48}
      onError={() => {
        setFailed(true);
      }}
    />
  );
}

/**
 * Category cards and the free-visit link.
 *
 * @param props - Page copy and branch selection handler.
 */
export function CalculatorCategoryPicker(props: {
  copy: CalculatorPageViewModel["copy"];
  onChoose: (branch: BranchId) => void;
}): ReactElement {
  return (
    <>
      <div className="calculator-picker">
        <p className="calculator-picker__label">{props.copy.pickerLabelBg}</p>
        <p className="calculator-picker__duration">
          {props.copy.pickerDurationBg}
        </p>
        <div className="calculator-category-grid">
          {props.copy.categories.map((category) => (
            <Button
              key={category.id}
              variant="secondary"
              className={
                category.enabled
                  ? "calculator-category"
                  : "calculator-category calculator-category--disabled"
              }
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
      <p className="calculator-picker__footnote">
        <Button variant="text" href={props.copy.freeVisitHref}>
          {props.copy.freeVisitLabelBg}
        </Button>
      </p>
    </>
  );
}
