/**
 * @file contacts page loader with optional calculator hand-off.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "@/contracts/calculator/answers";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";
import { readContentJson } from "@/logic/shared/readContentJson";
import { parsePagesData } from "@/logic/shared/parsePagesData";

describe("loadContactsPage", () => {
  it("uses default hero without calculator params", () => {
    const page = loadContactsPage();
    const defaultHero = parsePagesData(
      readContentJson("content/site/page-hero.json"),
    ).contacts;
    expect(page.hero).toEqual(defaultHero);
    expect(page.handoff).toBeUndefined();
    expect(page.quickEstimateLabelBg.length).toBeGreaterThan(0);
  });

  it("switches hero and attaches handoff when params are valid", () => {
    const params = {
      calculatorBranch: "bathroom",
      calculatorAnswers: JSON.stringify({
        ...emptyFlowAnswers(),
        selected: { developedBand: ["bandSmall"] },
      }),
    };
    const page = loadContactsPage(params);
    expect(page.hero.title).toBe("Изпратете калкулацията си");
    expect(page.handoff?.branchId).toBe("bathroom");
    expect(page.handoff?.estimate.totalLabelBg).toBeTruthy();
  });
});
