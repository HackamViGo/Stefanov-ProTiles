/**
 * @file Bathroom branch copy and prompts in committed JSON.
 */

import { describe, expect, it } from "vitest";

import {
  buildCatalogIndex,
  pricedCatalogItem,
} from "@/contracts/calculator/catalog";
import type {
  BranchDocument,
  BranchOption,
} from "@/contracts/calculator/types";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

import { loadBathroomBranch } from "./loadCalculatorContent";

/**
 * Asserts question and hint copy for one committed step.
 *
 * @param branch Parsed bathroom branch document.
 * @param stepId Step id in bathroom.json.
 * @param questionBg Expected questionBg.
 * @param hintBg Expected hintBg.
 */
function expectStepQuestionAndHint(
  branch: BranchDocument,
  stepId: string,
  questionBg: string,
  hintBg: string,
): void {
  const step = branch.steps.find((candidate) => candidate.id === stepId);
  expect(step?.questionBg).toBe(questionBg);
  expect(step?.hintBg).toBe(hintBg);
}

/**
 * Asserts debris DecisionDialog copy from SPEC C10-8 on the demolition step.
 *
 * @param branch Parsed bathroom branch document.
 */
function expectDebrisPromptCopy(branch: BranchDocument): void {
  const prompt = branch.steps.find((step) => step.id === "demolition")?.prompt;
  expect(prompt?.titleBg).toBe("Да включим ли извозване на отпадъка?");
  expect(prompt?.bodyBg).toBe(
    "При къртене обикновено остава строителен отпадък. При „Да“ добавяме отделна позиция в обобщението за извозване и такси за депо — с индивидуална стойност след уточнение.",
  );
  expect(prompt?.yesBg).toBe("Да");
  expect(prompt?.noBg).toBe("Не");
}

/**
 * Collects every baseCatalogCode referenced in bathroom.json options.
 *
 * @param branch Parsed bathroom branch document.
 * @returns Distinct base catalog codes in document order.
 */
function baseCatalogCodesFromOptions(options: BranchOption[]): string[] {
  return options.flatMap((option) =>
    option.baseCatalogCode === undefined ? [] : [option.baseCatalogCode],
  );
}

function bathroomBaseCatalogCodes(branch: BranchDocument): string[] {
  return branch.steps.flatMap((step) =>
    step.groups.flatMap((group) => baseCatalogCodesFromOptions(group.options)),
  );
}

/**
 * Asserts committed bathroom copy for SPEC C10-8 (questions, hints, debris prompt).
 *
 * @param branch Parsed bathroom branch document.
 */
function expectC10_8StepCopy(branch: BranchDocument): void {
  expectStepQuestionAndHint(
    branch,
    "developedArea",
    "Каква е разгърнатата площ на банята?",
    "Изберете, за да продължите.",
  );
  expectStepQuestionAndHint(
    branch,
    "demolition",
    "Има ли къртене на съществуващи покрития?",
    "Добавете само това, което ви трябва.",
  );
  expectStepQuestionAndHint(
    branch,
    "tilesAndGrout",
    "Какъв формат плочки ще се полагат?",
    "Изберете формат и фуга.",
  );
  expectStepQuestionAndHint(
    branch,
    "details",
    "Допълнителни детайли",
    "По избор. Добавете само това, което ви трябва.",
  );
  expect(branch.finalBg.inquiryCtaBg).toBe(
    "Изпратете запитване с тази калкулация",
  );
  expectDebrisPromptCopy(branch);
}

describe("bathroom.json chrome", () => {
  // spec: C10-2
  it("carries every branch navigation and summary chrome key", () => {
    const branch = loadBathroomBranch();
    expect(branch.backLabelBg).toBe("Назад");
    expect(branch.nextLabelBg).toBe("Продължете");
    expect(branch.chooseToContinueBg).toBe(
      "Изберете вариант, за да продължите.",
    );
    expect(branch.offerJumpLabelBg).toBe("Към обобщението");
    expect(branch.stepProgressAnnounceBg).toBe("Стъпка {current} от {total}");
    expect(branch.quantityErrorBg).toBe("Въведете число от {min} до {max}.");
    expect(branch.offerBarJumpLabelBg).toBe("Към обобщението ↓");
    expect(branch.offerBarEmptyTotalBg).toBe("Няма избор");
    expect(branch.noCountingTotalBg).toBe("Цената се уточнява при оглед");
    expect(branch.offerMoreLinesSuffixBg).toBe("+{count} още");
    expect(branch.finalLayout.readyBadgeBg).toBe("Калкулацията е готова");
    expect(branch.finalLayout.includedToggleBg).toBe("Какво включва ({count})");
    expect(branch.finalLayout.afterToggleBg).toBe(
      "Обсъждаме при оглед ({count})",
    );
  });

  // spec: C10-7
  it("uses approved branch chrome copy for the final screen and summary bar", () => {
    const branch = loadBathroomBranch();
    expect(branch.finalBg.titleBg).toBe("Вашата ориентировъчна цена");
    expect(branch.finalBg.offerTitleBg).toBe("Обобщение");
    expect(branch.finalBg.emptyOfferBg).toBe(
      "Изберете опции, за да видите цената",
    );
    expect(branch.finalBg.restartBg).toBe("Нова калкулация");
  });
});

describe("bathroom.json step copy", () => {
  // spec: C10-8
  it("keeps the old step questions and hints unchanged", () => {
    expect.hasAssertions();
    expectC10_8StepCopy(loadBathroomBranch());
  });

  // spec: C4.1-10
  it("defines the debris prompt that adds catalog line R05 on yes", () => {
    const branch = loadBathroomBranch();
    const prompt = branch.steps.find(
      (step) => step.id === "demolition",
    )?.prompt;
    expect(prompt?.yesAddsLineOf).toBe("R05");
    expect(prompt?.watch).toEqual([
      "demolishWalls",
      "demolishFloor",
      "demolishScreed",
    ]);
  });

  // spec: C4.5-3
  it("applies default quantity step 0.1 for m² demolition fields", () => {
    const branch = loadBathroomBranch();
    const walls = branch.steps
      .find((step) => step.id === "demolition")
      ?.groups[0]?.options.find((option) => option.id === "demolishWalls");
    expect(walls?.step).toBe(0.1);
    expect(walls?.min).toBe(0);
    expect(walls?.max).toBe(1000);
  });

  // spec: C8-16
  it("labels the total Ориентировъчна цена", () => {
    const branch = loadBathroomBranch();
    expect(branch.finalBg.totalLabelBg).toBe("Ориентировъчна цена");
  });

  // spec: C8-13
  it("shows the approved indicative-price disclaimer on the final screen", () => {
    const branch = loadBathroomBranch();
    expect(branch.finalBg.disclaimerBg).toBe(
      "Цената е ориентировъчна и не е гарантирана. Само труд, без материали. Точната цена се договаря при оглед на място.",
    );
  });

  // spec: C5-1
  it("resolves every baseCatalogCode to a priced catalog row", () => {
    const branch = loadBathroomBranch();
    const index = buildCatalogIndex(loadPricingCatalog());
    for (const code of bathroomBaseCatalogCodes(branch)) {
      const item = index[code];
      expect(
        item,
        `missing catalog row for baseCatalogCode ${code}`,
      ).toBeDefined();
      if (item === undefined) {
        continue;
      }
      expect(
        pricedCatalogItem(item),
        `baseCatalogCode ${code} must be a priced row with amountMinor`,
      ).toBeDefined();
    }
  });
});
