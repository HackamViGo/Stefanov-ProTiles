/**
 * @file calculator page layout.
 */

import type { ReactElement } from "react";
import type { BranchId } from "../../contracts/calculator/flow";
import type { CalculatorPageViewModel } from "../../contracts/calculator/calculatorPage";
import { PageHero } from "../organisms/shared/PageHero";
import { CalculatorWorkspace } from "../organisms/calculator/CalculatorWorkspace";

const BRANCHES: BranchId[] = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
];

function parseBranch(value: string | undefined): BranchId | undefined {
  if (value === undefined) {
    return undefined;
  }
  return BRANCHES.includes(value as BranchId)
    ? (value as BranchId)
    : undefined;
}

/**
 * Arranges calculator hero and workspace.
 *
 * @param props - Page view model and optional category query.
 */
export function CalculatorPageTemplate(
  props: CalculatorPageViewModel & { category?: string },
): ReactElement {
  const { category, copy, ...pageModel } = props;
  const initialBranch = parseBranch(category);
  return (
    <>
      <PageHero
        eyebrow={copy.heroEyebrowBg}
        title={copy.heroTitleBg}
      >
        {copy.heroLeadBg}
      </PageHero>
      <CalculatorWorkspace
        copy={copy}
        {...pageModel}
        {...(initialBranch !== undefined ? { initialBranch } : {})}
        backLabelBg={copy.backLabelBg}
        nextLabelBg={copy.nextLabelBg}
      />
    </>
  );
}
