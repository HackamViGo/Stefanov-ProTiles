/**
 * @file UI-LOGIC-DATA.md — calculator stub page view model.
 */

import { readContentJson } from "../shared/readContentJson";

type CalculatorPageData = {
  eyebrow: string;
  title: string;
  lead: string;
  comingSoon: string;
};

/**
 * Loads the calculator stub page view model.
 * {@link readContentJson}
 *
 * @returns Hero copy and coming-soon label for the calculator template.
 */
export function loadCalculatorPage(): {
  hero: { eyebrow: string; title: string; lead: string };
  comingSoon: string;
} {
  const raw = readContentJson("content/calculator-page.json");
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator-page.json must be a JSON object");
  }
  const data = raw as CalculatorPageData;
  return {
    hero: {
      eyebrow: data.eyebrow,
      title: data.title,
      lead: data.lead,
    },
    comingSoon: data.comingSoon,
  };
}
