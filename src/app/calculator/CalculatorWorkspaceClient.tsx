/**
 * @file UI-LOGIC-DATA.md — client bathroom calculator workspace (imports Logic from app layer).
 */
"use client";

import type { ReactElement } from "react";
import { useMemo, useState } from "react";
import {
  applyBathroomFloorBand,
  applyBathroomTilePackage,
  buildBathroomCalculatorInput,
  createDefaultBathroomAnswers,
} from "../../site/calculator/buildBathroomInput";
import { calculateBathroomEstimate } from "../../site/calculator/calculateBathroomEstimate";
import type {
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
} from "../../site/calculator/calculatorTypes";
import { formatPricingEstimateDisplay } from "../../site/calculator/formatEstimateDisplay";
import {
  BathroomFloorBandStep,
  BathroomSummaryStep,
  BathroomTilePackageStep,
} from "./BathroomCalculatorSteps";

type CalculatorCategory = {
  id: string;
  titleBg: string;
  descriptionBg: string;
  enabled: boolean;
};

type BathroomFlowCopy = {
  steps: {
    floorBand: {
      titleBg: string;
      choices: { id: string; titleBg: string; descriptionBg?: string }[];
    };
    tilePackage: {
      titleBg: string;
      choices: { id: string; titleBg: string; descriptionBg?: string }[];
    };
    summary: {
      titleBg: string;
      subtotalLabelBg: string;
      contactsHref: string;
      contactsButtonBg: string;
    };
  };
  nav: { backBg: string; nextBg: string; restartBg: string };
};

function CalculatorCategoryPicker(props: {
  categories: CalculatorCategory[];
  comingSoonBg: string;
  onSelect: (id: string, enabled: boolean) => void;
}): ReactElement {
  return (
    <div className="calculator-category-grid">
      {props.categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`calculator-choice${category.enabled ? "" : " calculator-choice--disabled"}`}
          disabled={!category.enabled}
          onClick={() => {
            props.onSelect(category.id, category.enabled);
          }}
        >
          <span className="calculator-choice__title">{category.titleBg}</span>
          <span className="calculator-choice__description">
            {category.enabled ? category.descriptionBg : props.comingSoonBg}
          </span>
        </button>
      ))}
    </div>
  );
}

function BathroomStepNav(props: {
  step: number;
  backLabel: string;
  nextLabel: string;
  onBack: () => void;
  onNext: () => void;
}): ReactElement {
  return (
    <div className="calculator-step-actions">
      <button
        type="button"
        className="button button--secondary"
        onClick={props.onBack}
      >
        {props.backLabel}
      </button>
      <button type="button" className="button button--primary" onClick={props.onNext}>
        {props.nextLabel}
      </button>
    </div>
  );
}

/**
 * Interactive bathroom calculator: category pick, two steps, estimate summary.
 */
export function CalculatorWorkspaceClient(props: {
  categories: CalculatorCategory[];
  comingSoonBg: string;
  bathroom: BathroomFlowCopy;
  catalog: CalculatorCatalogSnapshot;
}): ReactElement {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<BathroomFlowAnswers>(() =>
    createDefaultBathroomAnswers(),
  );

  const estimateDisplay = useMemo(() => {
    if (categoryId !== "bathroom" || step < 3) return null;
    const input = buildBathroomCalculatorInput(answers);
    const estimate = calculateBathroomEstimate(props.catalog, input);
    return formatPricingEstimateDisplay(estimate);
  }, [answers, categoryId, props.catalog, step]);

  function resetBathroomFlow(): void {
    setStep(1);
    setAnswers(createDefaultBathroomAnswers());
  }

  function selectCategory(id: string, enabled: boolean): void {
    if (!enabled) return;
    setCategoryId(id);
    if (id === "bathroom") resetBathroomFlow();
  }

  let body: ReactElement;

  if (categoryId === null) {
    body = (
      <CalculatorCategoryPicker
        categories={props.categories}
        comingSoonBg={props.comingSoonBg}
        onSelect={selectCategory}
      />
    );
  } else if (categoryId === "bathroom" && step === 1) {
    body = (
      <BathroomFloorBandStep
        titleBg={props.bathroom.steps.floorBand.titleBg}
        choices={props.bathroom.steps.floorBand.choices}
        selectedId={answers.floorBandId}
        onSelect={(id) => {
          setAnswers((current) => applyBathroomFloorBand(current, id));
        }}
      />
    );
  } else if (categoryId === "bathroom" && step === 2) {
    body = (
      <BathroomTilePackageStep
        titleBg={props.bathroom.steps.tilePackage.titleBg}
        choices={props.bathroom.steps.tilePackage.choices}
        selectedId={answers.tilePackageNote}
        onSelect={(id) => {
          setAnswers((current) => applyBathroomTilePackage(current, id));
        }}
      />
    );
  } else if (categoryId === "bathroom" && step >= 3) {
    body = (
      <BathroomSummaryStep
        summary={props.bathroom.steps.summary}
        estimate={estimateDisplay}
        restartLabel={props.bathroom.nav.restartBg}
        onRestart={resetBathroomFlow}
      />
    );
  } else {
    body = <p>{props.comingSoonBg}</p>;
  }

  return (
    <section id="calculator-workspace" className="section calculator-workspace">
      <div className="container">
        {body}
        {categoryId === "bathroom" && step <= 2 ? (
          <BathroomStepNav
            step={step}
            backLabel={props.bathroom.nav.backBg}
            nextLabel={props.bathroom.nav.nextBg}
            onBack={() => {
              if (step > 1) setStep((value) => value - 1);
              else setCategoryId(null);
            }}
            onNext={() => {
              setStep((value) => value + 1);
            }}
          />
        ) : null}
      </div>
    </section>
  );
}
