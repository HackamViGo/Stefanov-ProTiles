/**
 * @file UI-LOGIC-DATA.md — calculator page view model for the route and client workspace.
 */

import { loadPricingCatalog } from "../pricing/loadPricingCatalog";
import { readContentJson } from "../shared/readContentJson";
import type {
  CalculatorCatalogSnapshot,
  FlowChoiceOption,
} from "./calculatorTypes";

type CalculatorCategory = {
  id: string;
  titleBg: string;
  descriptionBg: string;
  enabled: boolean;
};

type BathroomStepCopy = {
  titleBg: string;
  choices: FlowChoiceOption[];
};

type BathroomFlowCopy = {
  id: string;
  titleBg: string;
  descriptionBg: string;
  steps: {
    floorBand: BathroomStepCopy;
    tilePackage: BathroomStepCopy;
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
  nav: {
    backBg: string;
    nextBg: string;
    restartBg: string;
  };
};

type CalculatorPageData = {
  eyebrow: string;
  title: string;
  lead: string;
  categories: CalculatorCategory[];
  comingSoonBg: string;
};

function readBathroomFlowCopy(): BathroomFlowCopy {
  const raw = readContentJson("content/calculator/bathroom.json");
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator/bathroom.json must be a JSON object");
  }
  return raw as BathroomFlowCopy;
}

function readCalculatorPageData(): CalculatorPageData {
  const raw = readContentJson("content/calculator-page.json");
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator-page.json must be a JSON object");
  }
  return raw as CalculatorPageData;
}

/**
 * Loads the calculator page view model including bathroom workspace copy and catalog snapshot.
 */
export function loadCalculatorPage(): {
  hero: { eyebrow: string; title: string; lead: string };
  categories: CalculatorCategory[];
  comingSoonBg: string;
  bathroom: BathroomFlowCopy;
  catalog: CalculatorCatalogSnapshot;
} {
  const page = readCalculatorPageData();
  const catalog = loadPricingCatalog();
  const snapshot: CalculatorCatalogSnapshot = {
    tariffVersion: catalog.tariffVersion,
    items: catalog.items,
  };

  return {
    hero: {
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
    },
    categories: page.categories,
    comingSoonBg: page.comingSoonBg,
    bathroom: readBathroomFlowCopy(),
    catalog: snapshot,
  };
}
