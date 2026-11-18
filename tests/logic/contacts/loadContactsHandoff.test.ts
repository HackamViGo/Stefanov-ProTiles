/**
 * @file contacts calculator hand-off loader.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "@/contracts/calculator/answers";
import { calculatorBranchToServiceCategory } from "@/contracts/calculator/calculatorHandoff";
import { recomputeEstimate } from "@/logic/calculator/recomputeEstimate";
import { loadContactsHandoff } from "@/logic/contacts/loadContactsHandoff";
import { parseContactsJson } from "@/logic/contacts/contactsPageTypes";
import { readContentJson } from "@/logic/shared/readContentJson";

const handoffCopy = parseContactsJson(
  readContentJson("content/contacts/contacts.json"),
).handoffCopy;

function bathroomParams(overrides: Record<string, string> = {}) {
  const answers = {
    ...emptyFlowAnswers(),
    selected: { developedBand: ["bandSmall"] },
  };
  return new URLSearchParams({
    calculatorBranch: "bathroom",
    calculatorAnswers: JSON.stringify(answers),
    calculatorTotal: "от 9 999 €",
    ...overrides,
  });
}

describe("loadContactsHandoff", () => {
  it("builds a trusted estimate and ignores tampered client totals", () => {
    const params = bathroomParams();
    const vm = loadContactsHandoff(params, handoffCopy);
    const trusted = recomputeEstimate({
      branchId: "bathroom",
      answers: {
        ...emptyFlowAnswers(),
        selected: { developedBand: ["bandSmall"] },
      },
    });
    expect(vm?.estimate.totalLabelBg).toBe(trusted.totalLabelBg);
    expect(vm?.serviceCategory).toBe("bathroom");
    expect(vm?.detailsToggleBg).toContain("(");
    expect(vm?.detailsToggleBg).not.toContain("{count}");
  });

  it("maps staircase branch to stairs service category", () => {
    const params = new URLSearchParams({
      calculatorBranch: "staircase",
      calculatorAnswers: JSON.stringify(emptyFlowAnswers()),
    });
    const vm = loadContactsHandoff(params, handoffCopy);
    expect(vm?.serviceCategory).toBe(
      calculatorBranchToServiceCategory("staircase"),
    );
  });

  it("returns undefined for invalid branch or answers", () => {
    expect(
      loadContactsHandoff(
        new URLSearchParams({
          calculatorBranch: "nope",
          calculatorAnswers: "{}",
        }),
        handoffCopy,
      ),
    ).toBeUndefined();
    expect(
      loadContactsHandoff(
        new URLSearchParams({
          calculatorBranch: "interior",
          calculatorAnswers: "{bad",
        }),
        handoffCopy,
      ),
    ).toBeUndefined();
    expect(
      loadContactsHandoff(new URLSearchParams(), handoffCopy),
    ).toBeUndefined();
  });
});
