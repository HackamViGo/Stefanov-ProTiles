/**
 * @file bathroom flow content contracts (completion-plan P2).
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import { buildCalculatorCatalog } from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";

function loadCatalog() {
  const raw = JSON.parse(
    readFileSync("content/site/list-of-prices.json", "utf8"),
  ) as PricingCatalog;
  return buildCalculatorCatalog(raw);
}

describe("bathroom flow content", () => {
  const catalog = loadCatalog();
  const flowRaw: unknown = JSON.parse(
    readFileSync("content/calculator/bathroom.json", "utf8"),
  );
  const flow = parseFlow(flowRaw, catalog);

  it("has four question steps", () => {
    expect(flow.steps).toHaveLength(4);
    expect(flow.steps.map((step) => step.id)).toEqual([
      "developedArea",
      "demolition",
      "tilesAndGrout",
      "details",
    ]);
  });

  it("step 1 uses developed-area bands and area escape", () => {
    const step = flow.steps[0];
    expect(step?.advance).toBe("auto");
    expect(step?.groups[0]?.options).toHaveLength(4);
    expect(
      step?.groups[0]?.options.map((option) => option.catalogCode),
    ).toEqual(["B01", "B06", "B08", "B07"]);
    expect(
      step?.groups[0]?.options.find((option) => option.id === "bandLarge")
        ?.measureValue,
    ).toBe(40);
    expect(step?.escape?.labelBg).toBe("Не знам размерите");
    expect(step?.escape?.effect).toBe("add_inspection_line");
  });

  it("catalog T04 is 35 €/m² (Q2a)", () => {
    expect(catalog.itemsByCode["T04"]?.amountMinor).toBe(3500);
  });

  it("finalBg includes priority offer copy for skip final screen", () => {
    expect(flow.finalBg.priorityOfferBg.length).toBeGreaterThan(10);
  });

  it("step 3 wires premium formats and epoxy grout on area", () => {
    const step = flow.steps[2];
    const format = step?.groups[0]?.options.find(
      (o) => o.id === "format60x120",
    );
    expect(format?.baseCatalogCode).toBe("T01");
    expect(format?.quantityFrom).toBe("area");
    const grout = step?.groups[1];
    expect(grout?.mode).toBe("exclusive");
    const cement = grout?.options.find((o) => o.id === "groutCement");
    expect(cement?.catalogCode).toBeUndefined();
    expect(cement?.includedInPackage).toBe(true);
    const tileFormat = step?.groups[0];
    const standard = tileFormat?.options.find((o) => o.id === "formatStandard");
    expect(standard?.includedInPackage).toBe(true);
    const epoxy = grout?.options.find((o) => o.id === "groutEpoxy");
    expect(epoxy?.quantityFrom).toBe("area");
  });

  it("step 2 includes R03 demolition and debris prompt", () => {
    const step = flow.steps[1];
    expect(step?.id).toBe("demolition");
    expect(step?.advance).toBe("manual");
    const codes = step?.groups[0]?.options.map((option) => option.catalogCode);
    expect(codes).toContain("R03");
    expect(step?.prompt?.id).toBe("debris");
    expect(step?.prompt?.yesAddsLineOf).toBe("R05");
    expect(step?.prompt?.watch).toEqual([
      "demolishWalls",
      "demolishFloor",
      "demolishScreed",
    ]);
  });
});

describe("catalog P1 bands", () => {
  const catalog = loadCatalog();

  it("exposes B08 from_price at 200000 minor", () => {
    const item = catalog.itemsByCode["B08"];
    expect(item?.laborPriceKind).toBe("from_price");
    expect(item?.amountMinor).toBe(200_000);
  });

  it("classifies B07 as inspection_required", () => {
    expect(catalog.itemsByCode["B07"]?.laborPriceKind).toBe(
      "inspection_required",
    );
  });
});
