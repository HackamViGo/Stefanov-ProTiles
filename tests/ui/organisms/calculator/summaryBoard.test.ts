/**
 * @file SummaryBoard organism markup tests (static render).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  computeTotal,
  summaryBoardFinalGroupLabels,
} from "@/contracts/calculator/summary";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";
import { summaryFinalUsesMobileGroups } from "@/ui/hooks/calculator/summaryBoard/useSummaryFinalLayout";
import { SummaryBoard } from "@/ui/components/organisms/calculator/SummaryBoard";
import { buildHandoffSummaryBoardProps } from "@/contracts/handoff/handoffSummaryBoard";
import { goldenHandoffPayloadFixture } from "../../../helpers/handoffRoundTripFixture";
import { summaryBoardPresentationalFixture } from "../../../helpers/summaryBoardPresentationalFixture";
import { summaryBoardFixture } from "../../../helpers/summaryBoardFixture";

const labels = loadPricingDisplayLabels();

function renderSummary(
  overrides: Parameters<typeof summaryBoardPresentationalFixture>[0] = {},
): string {
  return renderToStaticMarkup(
    createElement(SummaryBoard, summaryBoardPresentationalFixture(overrides)),
  );
}

function totalInput(
  branch: ReturnType<typeof summaryBoardFixture>["branch"],
  overrides: Partial<Parameters<typeof computeTotal>[1]> = {},
) {
  return {
    totalLabelBg: branch.finalBg.totalLabelBg,
    emptyTotalBg: branch.offerBarEmptyTotalBg,
    noCountingTotalBg: branch.noCountingTotalBg,
    hasAnySelection: true,
    labels,
    ...overrides,
  };
}

describe("SummaryBoard smoke", () => {
  // spec: C11-5
  it("renders the summary shell without throwing", () => {
    expect(renderSummary()).toContain("calculator-summary");
  });
});

describe("SummaryBoard modes", () => {
  // spec: C9.1-1
  it("switches between live and final layout modes", () => {
    const live = renderSummary({ screen: "step" });
    expect(live).toContain("calculator-summary");
    expect(live).not.toContain("calculator-layout--final");

    const finalMarkup = renderSummary({ screen: "final" });
    expect(finalMarkup).toContain("calculator-layout--final");
    expect(finalMarkup).toContain("calculator-summary--final");
  });
});

describe("SummaryBoard rows and totals", () => {
  // spec: C8-3
  it("renders badge-only rows without a numeric price", () => {
    const branch = summaryBoardFixture().branch;
    const badgeOnly = {
      label: "Debris haul",
      badge: {
        variant: "inspection" as const,
        label: labels.catalog.inspectionRequired,
      },
      countsTowardTotal: false,
    };
    const html = renderSummary({
      screen: "final",
      summary: {
        lines: [badgeOnly],
        partitioned: { counting: [], included: [], afterVisit: [badgeOnly] },
        total: computeTotal([], totalInput(branch)),
      },
    });
    expect(html).toContain("status-badge--inspection");
    expect(html).not.toMatch(/calculator-summary__line-price">[\d,]+ €/);
  });

  // spec: C3-6
  it("does not render the home free-visit CTA", () => {
    expect(renderSummary()).not.toContain("Заяви оглед");
  });

  // spec: C8-15
  it("shows the inspection copy when no line counts toward the total", () => {
    const branch = summaryBoardFixture().branch;
    const html = renderSummary({
      screen: "final",
      summary: {
        lines: [],
        partitioned: { counting: [], included: [], afterVisit: [] },
        total: computeTotal([], totalInput(branch, { hasAnySelection: true })),
      },
    });
    expect(html).toContain("Цената се уточнява при оглед");
  });

  // spec: C8-16
  it("labels the total row with Ориентировъчна цена", () => {
    expect(renderSummary({ screen: "final" })).toContain("Ориентировъчна цена");
  });
});

describe("SummaryBoard embedded hand-off", () => {
  // spec: K4-4
  it("renders mobile hand-off details collapsed by default", () => {
    const { payload } = goldenHandoffPayloadFixture();
    const props = buildHandoffSummaryBoardProps({
      payload,
      totalLabelBg: "Ориентировъчна цена",
      mobileCollapse: { toggleLabel: "Виж детайлите (2)" },
    });
    const html = renderToStaticMarkup(createElement(SummaryBoard, props));
    expect(html).toContain('class="contact-handoff-board__details"');
    expect(html).toContain("Виж детайлите (2)");
    expect(html).not.toMatch(/<details[^>]*\bopen\b/);
  });

  // spec: C8-16
  it("labels the embedded hand-off total Ориентировъчна цена", () => {
    const { payload } = goldenHandoffPayloadFixture();
    const props = buildHandoffSummaryBoardProps({
      payload,
      totalLabelBg: "Ориентировъчна цена",
    });
    const html = renderToStaticMarkup(createElement(SummaryBoard, props));
    expect(html).toContain("Ориентировъчна цена");
  });

  // spec: C8-13
  it("shows the stored indicative-price disclaimer on embedded hand-off", () => {
    const { payload } = goldenHandoffPayloadFixture();
    const props = buildHandoffSummaryBoardProps({
      payload,
      totalLabelBg: "Ориентировъчна цена",
    });
    const html = renderToStaticMarkup(createElement(SummaryBoard, props));
    expect(html).toContain(payload.finalBg.disclaimerBg);
  });
});

describe("SummaryBoard layout chrome", () => {
  // spec: C9.1-4
  it("SSR final SummaryBoard renders one static group list (desktop default)", () => {
    const branch = summaryBoardFixture().branch;
    const included = {
      label: "Package",
      amount: "1250 €",
      countsTowardTotal: true,
    };
    const html = renderSummary({
      screen: "final",
      summary: {
        lines: [included],
        partitioned: { counting: [], included: [included], afterVisit: [] },
        total: {
          label: branch.finalBg.totalLabelBg,
          value: "1250 €",
        },
      },
    });
    expect(html).toContain(branch.finalBg.includedGroupBg);
    expect(html).toContain("(1)");
    expect(html).not.toContain("<details");
    expect(html.match(/<ul class="calculator-summary__lines"/g)?.length).toBe(
      1,
    );
  });

  // spec: C9.1-4
  it("uses accordion labels with counts on mobile final layout", () => {
    const branch = summaryBoardFixture().branch;
    expect(summaryFinalUsesMobileGroups(768)).toBe(true);
    expect(summaryFinalUsesMobileGroups(1280)).toBe(false);
    const labels = summaryBoardFinalGroupLabels(branch, 2, 1);
    expect(labels.included).toContain("2");
    expect(labels.after).toContain("1");
  });

  // spec: C9.1-5
  it("truncates live lines and shows the more-lines suffix", () => {
    const branch = summaryBoardFixture().branch;
    const lines = Array.from({ length: 7 }, (_, index) => ({
      label: `Line ${String(index + 1)}`,
      amount: "10 €",
      countsTowardTotal: true,
    }));
    const html = renderSummary({
      screen: "step",
      summary: {
        lines,
        partitioned: { counting: lines, included: [], afterVisit: [] },
        total: {
          label: branch.finalBg.totalLabelBg,
          value: "70 €",
        },
      },
    });
    expect(html).toContain("+2 още");
  });
});
