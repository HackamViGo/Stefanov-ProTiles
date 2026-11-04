/**
 * @file UI-LOGIC-DATA.md — calculator page layout with hero and workspace slot.
 */

import type { ReactElement, ReactNode } from "react";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the calculator hero and interactive workspace below it.
 */
export function CalculatorPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  workspace: ReactNode;
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      {props.workspace}
    </>
  );
}
