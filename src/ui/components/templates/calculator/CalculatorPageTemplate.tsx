/**
 * @file calculator page layout.
 */

import type { ReactElement } from "react";
import type { BranchId } from "@/contracts/calculator/flow";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import { CalculatorOffer } from "../../organisms/calculator/CalculatorOffer";
import { CalculatorSessionProvider } from "../../organisms/calculator/CalculatorSessionProvider";
import { CalculatorStep } from "../../organisms/calculator/CalculatorStep";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges calculator hero, session, Step, and Offer.
 *
 * @param props - Page view model and optional initial Branch.
 */
export function CalculatorPageTemplate(
  props: CalculatorPageViewModel & { initialBranch?: BranchId },
): ReactElement {
  const { initialBranch, ...pageModel } = props;
  return (
    <>
      <PageHero
        eyebrow={pageModel.copy.heroEyebrowBg}
        title={pageModel.copy.heroTitleBg}
      >
        {pageModel.copy.heroLeadBg}
      </PageHero>
      <CalculatorSessionProvider
        page={pageModel}
        {...(initialBranch !== undefined ? { initialBranch } : {})}
      >
        <CalculatorStep />
        <CalculatorOffer />
      </CalculatorSessionProvider>
    </>
  );
}
