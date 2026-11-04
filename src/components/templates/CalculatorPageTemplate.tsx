/**
 * @file UI-LOGIC-DATA.md — calculator page layout with hero and workspace.
 */

import type { ReactElement } from "react";
import type {
  CalculatorCatalogSnapshot,
  FlowChoiceOption,
} from "../../contracts/calculator/types";
import { CalculatorWorkspace } from "../organisms/calculator/CalculatorWorkspace";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the calculator hero and interactive workspace below it.
 */
export function CalculatorPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  categories: {
    id: string;
    titleBg: string;
    descriptionBg: string;
    enabled: boolean;
  }[];
  comingSoonBg: string;
  bathroom: {
    steps: {
      floorBand: { titleBg: string; choices: FlowChoiceOption[] };
      tilePackage: { titleBg: string; choices: FlowChoiceOption[] };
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
  catalog: CalculatorCatalogSnapshot;
}): ReactElement {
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
