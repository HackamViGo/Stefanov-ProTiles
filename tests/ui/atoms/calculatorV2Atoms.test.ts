/**
 * @file seam tests for calculator v2 atoms (static markup).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BranchButton } from "@/ui/components/atoms/BranchButton";
import { BranchIcon } from "@/ui/components/atoms/BranchIcon";
import { GroupTitle } from "@/ui/components/atoms/GroupTitle";
import { ProgressStrip } from "@/ui/components/atoms/ProgressStrip";
import { QuantityInput } from "@/ui/components/atoms/QuantityInput";
import { SelectionBox } from "@/ui/components/atoms/SelectionBox";
import { StatusBadge } from "@/ui/components/atoms/StatusBadge";
import { StepIndex } from "@/ui/components/atoms/StepIndex";
import { StepTitle } from "@/ui/components/atoms/StepTitle";

describe("calculator v2 atoms — controls", () => {
  // spec: C6-1
  it("BranchButton renders a disabled hub tile control", () => {
    const html = renderToStaticMarkup(
      createElement(BranchButton, {
        disabled: true,
        onClick: () => {},
        children: "Tile",
      }),
    );
    expect(html).toContain("calculator-category");
    expect(html).toContain("calculator-category--disabled");
    expect(html).toContain("disabled=");
  });

  // spec: C6-1
  it("BranchIcon renders next/image when not in CSS fallback mode", () => {
    const html = renderToStaticMarkup(
      createElement(BranchIcon, {
        src: "/media/categories/bathtub.png",
        fallbackVariant: "bathroom",
      }),
    );
    expect(html).toContain('alt=""');
    expect(html).toContain("calculator-category__icon--asset");
    expect(html).toContain('width="48"');
  });

  // spec: C6-1
  it("BranchIcon renders CSS fallback span when useFallback is true", () => {
    const html = renderToStaticMarkup(
      createElement(BranchIcon, {
        src: "/media/categories/bathtub.png",
        fallbackVariant: "staircase",
        useFallback: true,
      }),
    );
    expect(html).toContain("calculator-category__icon--staircase");
    expect(html).not.toContain("<img");
  });

  // spec: C6-1
  it("SelectionBox exposes radio semantics when selected", () => {
    const html = renderToStaticMarkup(
      createElement(SelectionBox, {
        mode: "radio",
        selected: true,
        onClick: () => {},
        children: "Option",
      }),
    );
    expect(html).toContain('role="radio"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain("calculator-option__button");
  });
});

describe("calculator v2 atoms — badges", () => {
  // spec: C6-1
  it("StatusBadge maps variant to calculator badge class", () => {
    const html = renderToStaticMarkup(
      createElement(StatusBadge, {
        variant: "inspection",
        children: "Visit",
      }),
    );
    expect(html).toContain("status-badge--inspection");
    expect(html).toContain("Visit");
  });

  // spec: C6-3
  it("StatusBadge renders status-badge--muted for the resume label", () => {
    const html = renderToStaticMarkup(
      createElement(StatusBadge, {
        variant: "muted",
        children: "Started",
      }),
    );
    expect(html).toContain("status-badge--muted");
    expect(html).toContain("Started");
  });
});

describe("calculator v2 atoms — quantity input", () => {
  // spec: C4.5-1
  it("QuantityInput is type text and passes comma values through unchanged", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityInput, {
        value: "2,5",
        onChange: () => {},
        ariaLabel: "Area",
      }),
    );
    expect(html).toContain('type="text"');
    expect(html).toMatch(/inputMode="decimal"|inputmode="decimal"/);
    expect(html).toContain('value="2,5"');
  });

  // spec: C4.5-2
  it("QuantityInput marks invalid state and shows unit affordance", () => {
    const html = renderToStaticMarkup(
      createElement(QuantityInput, {
        value: "0",
        onChange: () => {},
        unitLabel: "m2",
        ariaLabel: "Area",
        invalid: true,
      }),
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("calculator-option__unit");
    expect(html).toContain("m2");
  });
});

describe("calculator v2 atoms — progress and groups", () => {
  // spec: C6-1
  it("ProgressStrip renders segment states without the numeric label", () => {
    const html = renderToStaticMarkup(
      createElement(ProgressStrip, { current: 2, total: 4 }),
    );
    expect(html).toContain("calculator-progress__segment--done");
    expect(html).toContain("calculator-progress__segment--current");
    expect(html).not.toContain("calculator-progress__label");
  });

  // spec: C6-1
  it("StepIndex renders n/N only", () => {
    const html = renderToStaticMarkup(
      createElement(StepIndex, { current: 2, total: 5 }),
    );
    expect(html).toBe('<span class="calculator-progress__label">2 / 5</span>');
  });

  // spec: C6-1
  it("StepTitle renders the step question element", () => {
    const html = renderToStaticMarkup(
      createElement(StepTitle, { children: "Question copy" }),
    );
    expect(html).toContain("calculator-step__question");
    expect(html).toContain("Question copy");
  });
});

describe("calculator v2 atoms — group title", () => {
  // spec: C4.1-5
  it("GroupTitle renders helper under title and error styling", () => {
    const html = renderToStaticMarkup(
      createElement(GroupTitle, {
        title: "Group",
        helperText: "Pick one",
        error: true,
      }),
    );
    expect(html).toContain("calculator-group--error");
    expect(html).toContain("calculator-group__title");
    expect(html).toContain("calculator-step__nav-hint");
    expect(html).toContain("Pick one");
  });
});
