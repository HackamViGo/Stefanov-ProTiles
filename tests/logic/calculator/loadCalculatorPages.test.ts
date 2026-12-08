/**
 * @file Calculator hub and branch loaders (SPEC C1-2, C3-4).
 */

import { describe, expect, it } from "vitest";

import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { createCalculatorStorageAdapter } from "@/contracts/calculator/persistence";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";
import { loadCalculatorBranchPage } from "@/logic/calculator/loadCalculatorBranchPage";
import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import { useQuestionBoard } from "@/ui/hooks/calculator/useQuestionBoard";

import { loadBathroomBranch } from "../../content/loadCalculatorContent";

describe("loadCalculatorHubPage", () => {
  // spec: C1-2
  it("reads tariff version through loadPricingCatalog", () => {
    const shared = loadPricingCatalog();
    const hub = loadCalculatorHubPage();
    expect(hub.tariffVersion).toBe(shared.tariffVersion);
    expect(hub.page.categories).toHaveLength(4);
  });
});

describe("loadCalculatorBranchPage", () => {
  // spec: C1-2
  it("reuses the shared catalog loader for branch workspaces", () => {
    const shared = loadPricingCatalog();
    const page = loadCalculatorBranchPage("bathroom");
    expect(page.tariffVersion).toBe(shared.tariffVersion);
    expect(Object.keys(page.catalogIndex).length).toBeGreaterThan(0);
    expect(page.labels.catalog.quantityEqualsSeparator.length).toBeGreaterThan(
      0,
    );
    expect(page.branch.id).toBe("bathroom");
    expect(page.branch.finalBg.titleBg.length).toBeGreaterThan(0);
  });

  // WHY: useQuestionBoard / useSummaryBoard have no src caller until the #90
  // templates; delete this test in #90.
  // spec: C3-11
  it("loads props compatible with useQuestionBoard for bathroom", () => {
    const page = loadCalculatorBranchPage("bathroom");
    const storage = createCalculatorStorageAdapter({
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      length: 0,
      clear: () => {},
      key: () => null,
    });
    const props: UseQuestionBoardProps = {
      branch: page.branch,
      workspace: page.workspace,
      catalogIndex: page.catalogIndex,
      labels: page.labels,
      tariffVersion: page.tariffVersion,
      storage,
      navigateToHub: () => {},
      navigateToContacts: () => {},
    };
    expect(useQuestionBoard).toBeTypeOf("function");
    expect(props.workspace.steps.length).toBe(page.branch.steps.length);
  });

  // spec: C3-4
  it("sets step totals from the branch JSON step list", () => {
    const committed = loadBathroomBranch();
    const page = loadCalculatorBranchPage("bathroom");
    expect(page.branch.steps.length).toBe(committed.steps.length);
    expect(page.workspace.steps).toHaveLength(committed.steps.length);
  });
});
