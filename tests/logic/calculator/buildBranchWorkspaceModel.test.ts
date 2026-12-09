/**
 * @file Branch workspace price hints from catalog (SPEC C10-3, C5-1).
 */

import { describe, expect, it } from "vitest";

import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import { buildBranchWorkspaceModel } from "@/logic/calculator/buildBranchWorkspaceModel";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";
import { loadBathroomBranch } from "../../content/loadCalculatorContent";

describe("buildBranchWorkspaceModel — bathroom surcharge hints", () => {
  // spec: C5-1
  it("shows per-m² surcharge with a plus on baseCatalogCode format cards", () => {
    const branch = loadBathroomBranch();
    const index = buildCatalogIndex(loadPricingCatalog());
    const workspace = buildBranchWorkspaceModel(branch, index, labels);
    const tilesStep = workspace.steps.find(
      (step) => step.id === "tilesAndGrout",
    );
    const tileFormat = tilesStep?.groups.find(
      (group) => group.id === "tileFormat",
    );
    const hints = new Map(
      tileFormat?.options.map((option) => [option.id, option.priceHint]),
    );
    expect(hints.get("format60x120")).toBe("+3 € / м²");
    expect(hints.get("format120x120")).toBe("+13 € / м²");
    expect(hints.get("format60x120")).not.toContain("35");
  });
});
