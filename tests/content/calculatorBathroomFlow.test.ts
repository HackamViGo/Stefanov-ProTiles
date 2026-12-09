/**
 * @file Bathroom branch step flow in committed JSON.
 */

import { describe, expect, it } from "vitest";

import { loadBathroomBranch } from "./loadCalculatorContent";

describe("bathroom.json flow", () => {
  // spec: C5-1
  it("places tilesAndGrout after demolition and before details", () => {
    const branch = loadBathroomBranch();
    expect(branch.steps.map((step) => step.id)).toEqual([
      "developedArea",
      "demolition",
      "tilesAndGrout",
      "details",
    ]);
    const tiles = branch.steps.find((step) => step.id === "tilesAndGrout");
    expect(tiles?.requiredGroups).toEqual(["tileFormat"]);
    const groutEpoxy = tiles?.groups
      .find((group) => group.id === "grout")
      ?.options.find((option) => option.id === "groutEpoxy");
    expect(groutEpoxy?.quantityFrom).toBe("area");
    const format60 = tiles?.groups
      .find((group) => group.id === "tileFormat")
      ?.options.find((option) => option.id === "format60x120");
    expect(format60?.baseCatalogCode).toBe("T01");
  });

  // spec: C8-14
  it("marks the size group as the base package group", () => {
    const branch = loadBathroomBranch();
    const sizeGroup = branch.steps[0]?.groups[0];
    expect(sizeGroup?.id).toBe("developedBand");
    expect(sizeGroup?.basePackage).toBe(true);
  });

  // spec: C4.1-5
  it("requires only the bathroom size group on step one", () => {
    const branch = loadBathroomBranch();
    const sizeStep = branch.steps.find((step) => step.id === "developedArea");
    expect(sizeStep?.requiredGroups).toEqual(["developedBand"]);
    expect(
      branch.steps
        .filter(
          (step) => step.id !== "developedArea" && step.id !== "tilesAndGrout",
        )
        .every((step) => step.requiredGroups.length === 0),
    ).toBe(true);
  });

  // spec: C4.1-7
  it("keeps Няма нужда от къртене as a clearsGroup choice", () => {
    const branch = loadBathroomBranch();
    const demolition = branch.steps.find((step) => step.id === "demolition");
    const none = demolition?.groups[0]?.options.find(
      (option) => option.id === "demolitionNone",
    );
    expect(none?.clearsGroup).toBe(true);
    expect(none?.titleBg).toBe("Няма нужда от къртене");
  });

  // spec: C4.1-9
  it("routes Друго (B07) to the final screen", () => {
    const branch = loadBathroomBranch();
    const other = branch.steps[0]?.groups[0]?.options.find(
      (option) => option.catalogCode === "B07",
    );
    expect(other?.routesToFinal).toBe(true);
  });
});
