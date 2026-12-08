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

describe("calculator v2 molecules — BranchPick", () => {
  // spec: C3-13
  it("BranchPick renders BranchIcon asset inside the hub tile", () => {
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
    expect(html).toContain("calculator-category__icon--asset");
    expect(html).toContain('alt=""');
    expect(html).toContain("calculator-category__title");
    expect(html).toContain("Bathroom");
  });

  // spec: C4.4-1
  it("BranchPick renders status-badge--muted with the resume label", () => {
    const html = renderToStaticMarkup(
      createElement(BranchPick, {
        title: "Bathroom",
        description: "Scope",
        iconSrc: "/media/categories/bathtub.png",
        iconFallbackVariant: "bathroom",
        badge: { variant: "muted", label: "Resume" },
        onClick: () => {},
      }),
    );
    expect(html).toContain("status-badge--muted");
    expect(html).toContain("calculator-category__badge");
    expect(html).toContain("Resume");
  });

  // spec: C3-14
  it("BranchPick keeps a disabled tile with a StatusBadge label", () => {
    const html = renderToStaticMarkup(
      createElement(BranchPick, {
        title: "Stairs",
        description: "Later",
        iconSrc: "/media/categories/stairs.png",
        iconFallbackVariant: "staircase",
        disabled: true,
        badge: { variant: "inspection", label: "Soon" },
        onClick: () => {},
      }),
    );
    expect(html).toContain("calculator-category--disabled");
    expect(html).toContain("disabled=");
    expect(html).toContain("status-badge");
    expect(html).toContain("Soon");
  });
});

describe("calculator v2 molecules — quantity card selection", () => {
  // spec: C2-7
  it("QuantityCard shows QuantityInput only when selected and quantity is set", () => {
    const badgeOnly = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Band",
        mode: "radio",
        selected: true,
        badgeVariant: "inspection",
        badgeLabel: "Visit",
        onClick: () => {},
      }),
    );
    expect(badgeOnly).toContain("calculator-option--selected");
    expect(badgeOnly).toContain("status-badge--inspection");
    expect(badgeOnly).not.toContain("calculator-option__input");

    const unselected = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Area",
        mode: "toggle",
        selected: false,
        quantityValue: "3",
        onQuantityChange: () => {},
        onClick: () => {},
      }),
    );
    expect(unselected).not.toContain("calculator-option__input");

    const selected = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Area",
        mode: "toggle",
        selected: true,
        quantityValue: "3",
        onQuantityChange: () => {},
        onClick: () => {},
      }),
    );
    expect(selected).toContain('value="3"');
    expect(selected).toContain("calculator-option__input");
  });
});

describe("calculator v2 molecules — quantity card validation", () => {
  // spec: C4.5-4
  it("QuantityCard shows invalid quantity message on the card", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Area",
        mode: "toggle",
        selected: true,
        quantityValue: "0",
        onQuantityChange: () => {},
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

  // spec: C4.1-5
  it("QuantityCard never adds per-card required-group error styling", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityCard, {
        title: "Area",
        mode: "radio",
        selected: false,
        invalidQuantityMessage: "Field error only",
        onClick: () => {},
      }),
    );
    expect(html).not.toContain("calculator-option--required-error");
    expect(html).toContain("Field error only");
  });
});

describe("calculator v2 molecules — progress", () => {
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
    expect(html).toContain("calculator-summary__line");
    expect(html).toContain("calculator-summary__line-price");
    expect(html).toContain("status-badge--included");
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
    expect(html).toContain("calculator-summary-bar");
    expect(html).toContain("calculator-summary-bar__total");
    expect(html).toContain("from 400 EUR");
  });
});
