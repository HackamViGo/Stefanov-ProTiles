/**
 * @file seam tests for calculator v2 molecules (static markup).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BranchPick } from "@/ui/components/molecules/BranchPick";
import { DecisionDialog } from "@/ui/components/molecules/DecisionDialog";
import { ProgressBar } from "@/ui/components/molecules/ProgressBar";
import { QuantityCard } from "@/ui/components/molecules/QuantityCard";
import { SummaryBar } from "@/ui/components/molecules/SummaryBar";
import { SummaryRow } from "@/ui/components/molecules/SummaryRow";

describe("calculator v2 molecules — pick and rows", () => {
  // spec: C6-1
  it("BranchPick renders hub tile atoms and category copy classes", () => {
    const html = renderToStaticMarkup(
      createElement(BranchPick, {
        title: "Bathroom",
        description: "Scope",
        iconSrc: "/media/categories/bathtub.png",
        iconFallbackVariant: "bathroom",
        onClick: () => {},
      }),
    );
    expect(html).toContain("calculator-category");
    expect(html).toContain("calculator-category__title");
    expect(html).toContain("Bathroom");
  });

  // spec: C6-1
  it("ProgressBar wraps strip and step index in calculator-progress", () => {
    const html = renderToStaticMarkup(
      createElement(ProgressBar, { current: 1, total: 3 }),
    );
    expect(html).toContain("calculator-progress");
    expect(html).toContain("calculator-progress__segment");
    expect(html).toContain("calculator-progress__label");
    expect(html).toContain("1 / 3");
  });

  // spec: C2-7
  it("QuantityCard without quantity marks selected option and shows badge", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Band",
        mode: "radio",
        selected: true,
        badgeVariant: "inspection",
        badgeLabel: "Visit",
        onClick: () => {},
      }),
    );
    expect(html).toContain("calculator-option--selected");
    expect(html).toContain("calculator-badge--inspection");
    expect(html).toContain('role="radio"');
  });

  // spec: C4.5-1
  it("QuantityCard shows invalid quantity message on the card", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Area",
        mode: "toggle",
        quantityValue: "0",
        onQuantityChange: () => {},
        quantityStep: 0.1,
        quantityAriaLabel: "Area",
        invalidQuantityMessage: "Invalid qty",
        quantityInvalid: true,
        onClick: () => {},
      }),
    );
    expect(html).toContain("calculator-option__error");
    expect(html).toContain("Invalid qty");
    expect(html).toContain('aria-invalid="true"');
  });
});

describe("calculator v2 molecules — chrome", () => {
  // spec: C6-1
  it("SummaryRow renders offer line price and badge", () => {
    const html = renderToStaticMarkup(
      createElement(SummaryRow, {
        label: "Tiles",
        amount: "120 EUR",
        badgeVariant: "included",
        badgeLabel: "Included",
      }),
    );
    expect(html).toContain("calculator-offer__line");
    expect(html).toContain("calculator-offer__line-price");
    expect(html).toContain("calculator-badge--included");
  });

  // spec: C4.4-2
  it("DecisionDialog uses calculator-prompt and two button variants", () => {
    const html = renderToStaticMarkup(
      createElement(DecisionDialog, {
        open: true,
        title: "Confirm",
        body: "Continue?",
        confirmLabel: "Yes",
        cancelLabel: "No",
        onConfirm: () => {},
        onCancel: () => {},
      }),
    );
    expect(html).toContain("calculator-prompt");
    expect(html).toContain("button--primary");
    expect(html).toContain("button--secondary");
    expect(html).toContain('open=""');
  });

  // spec: C6-1
  it("SummaryBar renders mobile offer bar layout", () => {
    const html = renderToStaticMarkup(
      createElement(SummaryBar, {
        buttonLabel: "Continue",
        totalText: "from 400 EUR",
        onButtonClick: () => {},
      }),
    );
    expect(html).toContain("calculator-offer-bar");
    expect(html).toContain("calculator-offer-bar__total");
    expect(html).toContain("from 400 EUR");
  });
});
