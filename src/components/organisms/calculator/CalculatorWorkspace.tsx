/**
 * @file UI-LOGIC-DATA.md — interactive calculator workspace (client organism).
 */
"use client";

import type { ReactElement } from "react";
import type {
  CalculatorCatalogSnapshot,
  FlowChoiceOption,
} from "../../../contracts/calculator/types";
import { useBathroomCalculatorWorkspace } from "../../../hooks/useBathroomCalculatorWorkspace";
import {
  BathroomFloorBandStep,
  BathroomTilePackageStep,
} from "../../molecules/calculator/BathroomCalculatorSteps";
import { BathroomSummaryStep } from "../../molecules/calculator/BathroomSummaryStep";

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
      choices: FlowChoiceOption[];
    };
    tilePackage: {
      titleBg: string;
      choices: FlowChoiceOption[];
    };
    summary: {
      titleBg: string;
      subtotalLabelBg: string;
      tableHeaderPositionBg: string;
      tableHeaderLaborBg: string;
      quotationNoticeBg: string;
      estimateLoadingBg: string;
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
      <button
        type="button"
        className="button button--primary"
        onClick={props.onNext}
      >
        {props.nextLabel}
      </button>
    </div>
  );
}

/**
 * Category picker and bathroom estimate flow.
 */
export function CalculatorWorkspace(props: {
  categories: CalculatorCategory[];
  comingSoonBg: string;
  bathroom: BathroomFlowCopy;
  catalog: CalculatorCatalogSnapshot;
}): ReactElement {
  const workspace = useBathroomCalculatorWorkspace(props.catalog);

  let body: ReactElement;

  if (workspace.categoryId === null) {
    body = (
      <CalculatorCategoryPicker
        categories={props.categories}
        comingSoonBg={props.comingSoonBg}
        onSelect={workspace.selectCategory}
      />
    );
  } else if (workspace.categoryId === "bathroom" && workspace.step === 1) {
    body = (
      <BathroomFloorBandStep
        titleBg={props.bathroom.steps.floorBand.titleBg}
        choices={props.bathroom.steps.floorBand.choices}
        selectedId={workspace.answers.floorBandId}
        onSelect={workspace.applyFloorBand}
      />
    );
  } else if (workspace.categoryId === "bathroom" && workspace.step === 2) {
    body = (
      <BathroomTilePackageStep
        titleBg={props.bathroom.steps.tilePackage.titleBg}
        choices={props.bathroom.steps.tilePackage.choices}
        selectedId={workspace.answers.tilePackageNote}
        onSelect={workspace.applyTilePackage}
      />
    );
  } else if (workspace.categoryId === "bathroom" && workspace.step >= 3) {
    body = (
      <BathroomSummaryStep
        summary={props.bathroom.steps.summary}
        estimate={workspace.estimateDisplay}
        estimateLoading={workspace.estimateLoading}
        restartLabel={props.bathroom.nav.restartBg}
        onRestart={workspace.resetBathroomFlow}
      />
    );
  } else {
    body = <p>{props.comingSoonBg}</p>;
  }

  return (
    <section id="calculator-workspace" className="section calculator-workspace">
      <div className="container">
        {body}
        {workspace.categoryId === "bathroom" && workspace.step <= 2 ? (
          <BathroomStepNav
            backLabel={props.bathroom.nav.backBg}
            nextLabel={props.bathroom.nav.nextBg}
            onBack={() => {
              if (workspace.step > 1) workspace.setStep((value) => value - 1);
              else workspace.backToCategories();
            }}
            onNext={() => {
              workspace.setStep((value) => value + 1);
            }}
          />
        ) : null}
      </div>
    </section>
  );
}
