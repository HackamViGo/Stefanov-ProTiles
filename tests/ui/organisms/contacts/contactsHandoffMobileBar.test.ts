/**
 * @file contacts hand-off mobile summary bar (K4-4).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { buildHandoffSummaryBoardProps } from "@/contracts/handoff/handoffSummaryBoard";
import type { SummaryBoardEmbeddedProps } from "@/contracts/handoff/handoffSummaryBoard";
import { SummaryBoard } from "@/ui/components/organisms/calculator/SummaryBoard";
import { goldenHandoffPayloadFixture } from "../../../helpers/handoffRoundTripFixture";

/** K5-1 — constant label from contacts.json `handoff` copy. */
const CONTACTS_HANDOFF_MOBILE_DETAILS_LABEL = "Вижте детайлите";

function buildMobileCollapsedHandoffProps(): SummaryBoardEmbeddedProps {
  const { payload } = goldenHandoffPayloadFixture();
  return buildHandoffSummaryBoardProps({
    payload,
    totalLabelBg: "Ориентировъчна цена",
    mobileCollapse: { toggleLabel: CONTACTS_HANDOFF_MOBILE_DETAILS_LABEL },
  });
}

function renderMobileHandoffBoardHtml(): string {
  return renderToStaticMarkup(
    createElement(SummaryBoard, buildMobileCollapsedHandoffProps()),
  );
}

describe("contacts hand-off mobile summary bar", () => {
  // spec: K4-4
  it("starts collapsed: toggle shows Вижте детайлите with aria-expanded false and hides the board panel", () => {
    const html = renderMobileHandoffBoardHtml();
    expect(html).toMatch(
      new RegExp(
        `<button[^>]*aria-expanded="false"[^>]*>${CONTACTS_HANDOFF_MOBILE_DETAILS_LABEL}`,
      ),
    );
    expect(html).toMatch(/<div[^>]*\bhidden\b[^>]*><aside/);
  });

  // spec: K4-4
  it("shows the total label and value on the bar while collapsed", () => {
    const props = buildMobileCollapsedHandoffProps();
    const html = renderToStaticMarkup(createElement(SummaryBoard, props));
    const hiddenPanelStart = html.search(/<div[^>]*\bhidden\b[^>]*>/);
    expect(hiddenPanelStart).toBeGreaterThan(-1);
    const barRegion = html.slice(0, hiddenPanelStart);
    expect(barRegion).toContain("Ориентировъчна цена");
    expect(barRegion).toContain(props.total.value);
  });
});
