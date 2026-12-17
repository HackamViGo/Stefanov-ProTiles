/**
 * @file calculator branch layout (SPEC C3-7, C3-8).
 */
"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import type {
  BranchWorkspaceModel,
  SummaryBoardHookInput,
} from "@/contracts/calculator/questionBoardViewModel";
import type { CatalogIndex } from "@/contracts/calculator/catalog";
import type { BranchDocument } from "@/contracts/calculator/types";
import type { PricingDisplayLabels } from "@/contracts/pricing/displayLabelsSchema";
import { SITE_PATHS, calculatorPath } from "@/contracts/site/siteRoutes";
import type { StairsPricingRules } from "@/contracts/pricing/catalogSchema";
import { useQuestionBoard } from "@/ui/hooks/calculator/useQuestionBoard";
import { useSummaryBoard } from "@/ui/hooks/calculator/useSummaryBoard";
import { mapCalculatorSummaryBoardProps } from "@/ui/hooks/calculator/mapCalculatorSummaryBoardProps";
import { QuestionBoard } from "../../organisms/calculator/QuestionBoard";
import { SummaryBoard } from "../../organisms/calculator/SummaryBoard";
import { PageHero } from "../../organisms/shared/PageHero";

type BranchPageModel = {
  branch: BranchDocument;
  workspace: BranchWorkspaceModel;
  catalogIndex: CatalogIndex;
  labels: PricingDisplayLabels;
  tariffVersion: string;
  stairsRules?: StairsPricingRules;
};

function BranchSummaryBoard(props: SummaryBoardHookInput): ReactElement {
  const board = useSummaryBoard(props);
  return <SummaryBoard {...mapCalculatorSummaryBoardProps(props, board)} />;
}

/**
 * Renders viewport-sized hero, QuestionBoard and SummaryBoard for one branch.
 *
 * @param props - Branch loader output for bathroom or future branches.
 */
export function BranchTemplate(props: BranchPageModel): ReactElement {
  const router = useRouter();
  const { questionBoard, summaryBoard, screen } = useQuestionBoard({
    branch: props.branch,
    workspace: props.workspace,
    catalogIndex: props.catalogIndex,
    ...(props.stairsRules !== undefined
      ? { stairsRules: props.stairsRules }
      : {}),
    labels: props.labels,
    tariffVersion: props.tariffVersion,
    navigateToHub: () => {
      router.push(calculatorPath());
    },
    navigateToContacts: () => {
      router.push(`${SITE_PATHS.contacts}?from=calculator`);
    },
  });
  const onStep = screen === "step";
  return (
    <>
      <PageHero
        eyebrow={props.branch.finalBg.eyebrowBg}
        title={props.branch.titleBg}
      />
      <div
        className={
          onStep
            ? "calculator-workspace container-content calculator-workspace--branch calculator-workspace--step"
            : "calculator-workspace container-content calculator-workspace--branch"
        }
      >
        {onStep ? (
          <div className="calculator-layout">
            <QuestionBoard {...questionBoard} />
            <BranchSummaryBoard {...summaryBoard} />
          </div>
        ) : (
          <BranchSummaryBoard {...summaryBoard} />
        )}
      </div>
    </>
  );
}
