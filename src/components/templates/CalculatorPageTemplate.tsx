/**
 * @file calculator page layout with hero and workspace.
 */

import type { ReactElement } from "react";
import type { CalculatorPageViewModel } from "../../contracts/calculatorPage";
import { CalculatorWorkspace } from "../organisms/calculator/CalculatorWorkspace";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the calculator hero and interactive workspace below it.
 *
 * @param props - Calculator page view model from Logic.
 */
export function CalculatorPageTemplate(
  props: CalculatorPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <CalculatorWorkspace
        categories={props.categories}
        comingSoonBg={props.comingSoonBg}
        bathroom={props.bathroom}
        catalog={props.catalog}
      />
    </>
  );
}
