/**
 * @file summary helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  applyEscape,
  prunePromptAnswers,
  selectOption,
  setPromptAnswer,
  setQuantity,
} from "@/contracts/calculator/answers";
import { resolveLineLabel } from "@/contracts/calculator/catalog";
import { filterVisibleSteps } from "@/contracts/calculator/flow";
import {
  buildSummaryViewModel,
  collectStepLines,
  computeTotal,
  effectiveCatalogUnitMinor,
  materializeLine,
  missingAreaInspectionLine,
  partitionLines,
  resolveMultiplier,
} from "@/contracts/calculator/summary";
import type { CatalogItem } from "@/contracts/pricing/catalogSchema";
import { formatMinorEur } from "@/contracts/pricing/formatMinorEur";
import {
  areaBandEscapeStep,
  calculatorCatalogIndex,
  calculatorContractFixture,
  freshStepAnswers,
  debrisPromptStep,
  quantityClearsGroupStep,
  tilesMaterialCommitted,
  visibleTilesPath,
} from "../../helpers/calculatorFixtures";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";
import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

import { loadStaircaseBranch } from "../../content/loadCalculatorContent";
import { goldenStairDimensionsAnswers } from "./goldenScenarioKit";

const contractIndex = calculatorCatalogIndex();

function fromPrefixed(amountMinor: number): string {
  return `${labels.catalog.prefixFrom}${formatMinorEur(amountMinor)}`;
}

function contractDemolitionRow() {
  const item = contractIndex["R01"];
  if (item === undefined) {
    throw new Error("missing R01");
  }
  return item;
}

function contractDemolitionOption() {
  const option = quantityClearsGroupStep().groups[0]?.options[0];
  if (option === undefined) {
    throw new Error("missing demolition option");
  }
  return option;
}

function contractInspectionEscape() {
  const step = areaBandEscapeStep();
  const escape = step.escape;
  if (escape === undefined) {
    throw new Error("missing escape");
  }
  return {
    step,
    escaped: applyEscape(escape, freshStepAnswers()),
  };
}

function contractIncludedRow() {
  const item = contractIndex["PKG1"];
  if (item === undefined) {
    throw new Error("missing PKG1");
  }
  return item;
}

function badgeCatalogItem(
  kind: Exclude<CatalogItem["laborPriceKind"], "priced" | "from_price">,
  code: string,
  titleBg: string,
): CatalogItem {
  return {
    code,
    titleBg,
    unit: "fixed",
    laborPriceKind: kind,
    visibility: "public",
    section: "bathroom",
  };
}

function materializeBadgeLine(input: {
  index: typeof contractIndex;
  kind: Exclude<CatalogItem["laborPriceKind"], "priced" | "from_price">;
  code: string;
  titleBg: string;
  optionId: string;
}) {
  const item = badgeCatalogItem(input.kind, input.code, input.titleBg);
  return materializeLine({
    item,
    option: {
      id: input.optionId,
      kind: "choice",
      catalogCode: input.code,
    },
    answers: freshStepAnswers(),
    index: { ...input.index, [input.code]: item },
    labels,
  });
}

function fourBadgePartitionFixture() {
  const index = contractIndex;
  const quantityOption = contractDemolitionOption();
  const { step, escaped } = contractInspectionEscape();
  const lines = [
    materializeLine({
      item: contractDemolitionRow(),
      option: quantityOption,
      answers: {
        ...freshStepAnswers(),
        selected: { demolitionItems: [quantityOption.id] },
        quantities: { [quantityOption.id]: 1 },
      },
      index,
      labels,
    }),
    materializeLine({
      item: contractIncludedRow(),
      option: { id: "pkg", kind: "choice", catalogCode: "PKG1" },
      answers: freshStepAnswers(),
      index,
      labels,
    }),
    materializeBadgeLine({
      index,
      kind: "complimentary_labor",
      code: "GFT1",
      titleBg: "Gift",
      optionId: "gift",
    }),
    materializeBadgeLine({
      index,
      kind: "inspection_required",
      code: "INSP1",
      titleBg: "Inspect",
      optionId: "insp",
    }),
    materializeBadgeLine({
      index,
      kind: "quotation_required",
      code: "QUO1",
      titleBg: "Quote",
      optionId: "quo",
    }),
    collectStepLines({ step, answers: escaped, index, labels })[0],
  ].filter((line): line is NonNullable<typeof line> => line !== undefined);
  return { index, quantityOption, partitioned: partitionLines(lines) };
}

describe("summary — pricing lines", () => {
  const index = contractIndex;

  // spec: C8-1
  it("materializeLine multiplies catalog price by quantity", () => {
    const quantityOption = contractDemolitionOption();
    const line = materializeLine({
      item: contractDemolitionRow(),
      option: quantityOption,
      answers: {
        ...freshStepAnswers(),
        selected: { demolitionItems: [quantityOption.id] },
        quantities: { [quantityOption.id]: 4 },
      },
      index,
      labels,
    });
    expect(line?.roundedMinor).toBe(6000);
    expect(line?.amount).toBe("60 €");
  });

  // spec: C8-6
  it("materializeLine keeps the от prefix on from_price amounts", () => {
    const item = index["S01"];
    if (item === undefined) {
      throw new Error("missing S01");
    }
    const line = materializeLine({
      item,
      option: { id: "stoneA", kind: "choice", catalogCode: "S01" },
      answers: freshStepAnswers(),
      index,
      labels,
    });
    if (item.amountMinor === undefined) {
      throw new Error("missing amountMinor");
    }
    expect(line?.amount).toBe(fromPrefixed(item.amountMinor));
    expect(line?.note).toBeUndefined();
  });

  // spec: C8-3
  it("badge rows carry no amount and do not count toward the total", () => {
    const line = materializeLine({
      item: contractIncludedRow(),
      option: { id: "pkg", kind: "choice", catalogCode: "PKG1" },
      answers: freshStepAnswers(),
      index,
      labels,
    });
    expect(line?.amount).toBeUndefined();
    expect(line?.countsTowardTotal).toBe(false);
  });
});

describe("summary — measures and escapes", () => {
  const index = contractIndex;

  // spec: C4.1-4
  it("resolveMultiplier reads measure values for quantityFrom options", () => {
    const item = index["B01"];
    if (item === undefined) {
      throw new Error("missing B01");
    }
    expect(
      resolveMultiplier({
        item,
        option: {
          id: "qtyFromArea",
          kind: "quantity",
          catalogCode: "B01",
          unit: "m2",
          quantityFrom: "area",
        },
        answers: freshStepAnswers(),
        measures: { area: 15 },
      }),
    ).toBe(15);
  });

  // spec: C4.1-3
  it("collectStepLines adds an inspection line when escape is active", () => {
    const { step, escaped } = contractInspectionEscape();
    const lines = collectStepLines({ step, answers: escaped, index, labels });
    expect(lines).toHaveLength(1);
    expect(lines[0]?.label).toBe("Inspection");
    expect(lines[0]?.amount).toBeUndefined();
  });
});

describe("summary — partitionLines", () => {
  // spec: C8-5
  it("routes all four badge kinds into offer, included and after-visit buckets", () => {
    const { index, quantityOption, partitioned } = fourBadgePartitionFixture();
    expect(partitioned.counting.map((line) => line.label)).toEqual([
      resolveLineLabel(quantityOption, index),
    ]);
    expect(partitioned.included.map((line) => line.badge?.variant)).toEqual([
      "included",
      "gift",
    ]);
    expect(partitioned.afterVisit.map((line) => line.badge?.variant)).toEqual([
      "inspection",
      "quotation",
      "inspection",
    ]);
  });
});

describe("summary — computeTotal plain sum", () => {
  // spec: C8-10
  it("sums rounded counting lines without от when multiple rows count", () => {
    const total = computeTotal(
      [
        {
          label: "A",
          roundedMinor: 6000,
          countsTowardTotal: true,
        },
        {
          label: "B",
          badge: { variant: "inspection", label: "x" },
          countsTowardTotal: false,
        },
        {
          label: "C",
          roundedMinor: 4000,
          countsTowardTotal: true,
        },
      ],
      {
        totalLabelBg: "Total",
        emptyTotalBg: "Empty",
        noCountingTotalBg: "Inspection",
        hasAnySelection: true,
        labels,
      },
    );
    expect(total.value).toBe(formatMinorEur(10_000));
    expect(total.value).not.toContain(labels.catalog.prefixFrom.trim());
  });
});

describe("summary — computeTotal base package от", () => {
  // spec: C8-10
  it("plain-sums base-package and other counting lines without от", () => {
    const total = computeTotal(
      [
        {
          label: "Package",
          roundedMinor: 125_000,
          countsTowardTotal: true,
          fromBasePackageGroup: true,
        },
        {
          label: "Extra",
          roundedMinor: 4000,
          countsTowardTotal: true,
        },
      ],
      {
        totalLabelBg: "Total",
        emptyTotalBg: "Empty",
        noCountingTotalBg: "Inspection",
        hasAnySelection: true,
        labels,
      },
    );
    expect(total.value).toBe(formatMinorEur(129_000));
    expect(total.value).not.toContain(labels.catalog.prefixFrom.trim());
  });

  // spec: C8-10
  it("uses от on the total only for a lone base-package counting line", () => {
    const total = computeTotal(
      [
        {
          label: "Package",
          roundedMinor: 125_000,
          countsTowardTotal: true,
          fromBasePackageGroup: true,
        },
      ],
      {
        totalLabelBg: "Total",
        emptyTotalBg: "Empty",
        noCountingTotalBg: "Inspection",
        hasAnySelection: true,
        labels,
      },
    );
    expect(total.value).toBe(fromPrefixed(125_000));
  });
});

describe("summary — collectStepLines base package", () => {
  // spec: C8-10
  it("collectStepLines marks rows from basePackage groups", () => {
    const step = {
      ...quantityClearsGroupStep(),
      groups: [
        {
          id: "packages",
          mode: "exclusive" as const,
          basePackage: true as const,
          min: 0,
          max: 1000,
          step: 1,
          options: [
            {
              id: "small",
              kind: "choice" as const,
              catalogCode: "X01",
            },
          ],
        },
      ],
    };
    const lines = collectStepLines({
      step,
      answers: {
        ...freshStepAnswers(),
        selected: { packages: ["small"] },
      },
      index: contractIndex,
      labels,
    });
    expect(lines).toHaveLength(1);
    expect(lines[0]?.fromBasePackageGroup).toBe(true);
  });
});

const bathroomDeltaIndex = buildCatalogIndex(loadPricingCatalog());

function epoxyGroutMaterializedLine(area?: number) {
  const f02 = bathroomDeltaIndex["F02"];
  if (f02 === undefined) {
    throw new Error("missing F02");
  }
  const measures = area === undefined ? {} : ({ area } as const);
  return materializeLine({
    item: f02,
    option: {
      id: "groutEpoxy",
      kind: "choice",
      catalogCode: "F02",
      quantityFrom: "area",
    },
    answers: { ...freshStepAnswers(), measures: { ...measures } },
    ...(area !== undefined ? { measures: { area } } : {}),
    index: bathroomDeltaIndex,
    labels,
  });
}

// spec: C8-9
describe("summary — effectiveCatalogUnitMinor", () => {
  it("returns the per-m² delta over the base row", () => {
    const t04 = bathroomDeltaIndex["T04"];
    if (t04 === undefined) {
      throw new Error("missing T04");
    }
    expect(
      effectiveCatalogUnitMinor({
        option: {
          id: "format60x120",
          kind: "choice",
          catalogCode: "T04",
          baseCatalogCode: "T01",
        },
        item: t04,
        index: bathroomDeltaIndex,
      }),
    ).toBe(300);
  });
});

// spec: C8-3
describe("summary — materializeLine no-price badge", () => {
  it("shows the inspection badge for quotation_required rows", () => {
    const t06 = bathroomDeltaIndex["T06"];
    if (t06 === undefined) {
      throw new Error("missing T06");
    }
    const line = materializeLine({
      item: t06,
      option: {
        id: "formatLarge",
        kind: "choice",
        catalogCode: "T06",
      },
      answers: {
        ...freshStepAnswers(),
        measures: { area: 15 },
      },
      measures: { area: 15 },
      index: bathroomDeltaIndex,
      labels,
    });
    expect(line?.badge?.label).toBe(labels.catalog.inspectionRequired);
    expect(line?.amount).toBeUndefined();
  });
});

// spec: C5-1
describe("summary — materializeLine missing band area", () => {
  it("shows the inspection badge when area measure is absent", () => {
    const f02 = bathroomDeltaIndex["F02"];
    if (f02 === undefined) {
      throw new Error("missing F02");
    }
    const line = epoxyGroutMaterializedLine();
    expect(line?.badge?.label).toBe(labels.catalog.inspectionRequired);
    expect(
      missingAreaInspectionLine({
        option: {
          id: "groutEpoxy",
          kind: "choice",
          catalogCode: "F02",
          quantityFrom: "area",
        },
        label: f02.titleBg,
        labels,
      })?.countsTowardTotal,
    ).toBe(false);
  });
});

// spec: C8-1
describe("summary — epoxy grout full price", () => {
  it("multiplies F02 by the band area at the catalog unit price", () => {
    const line = epoxyGroutMaterializedLine(10);
    expect(line?.roundedMinor).toBe(16000);
    expect(line?.note).toContain("10");
    expect(line?.amount).toBe("160 €");
  });
});

// spec: C8-2
describe("summary — format surcharge quantity note", () => {
  it("shows band area times the T04 per-m² delta on B06", () => {
    const t04 = bathroomDeltaIndex["T04"];
    if (t04 === undefined) {
      throw new Error("missing T04");
    }
    const line = materializeLine({
      item: t04,
      option: {
        id: "format60x120",
        kind: "choice",
        catalogCode: "T04",
        baseCatalogCode: "T01",
        quantityFrom: "area",
      },
      answers: {
        ...freshStepAnswers(),
        measures: { area: 25 },
      },
      measures: { area: 25 },
      index: bathroomDeltaIndex,
      labels,
    });
    expect(line?.note).toBe(`25 м²${labels.catalog.quantityTimesSeparator}3 €`);
    expect(line?.amount).toBe("75 €");
  });
});

describe("summary — computeTotal rounding", () => {
  // spec: C8-10
  it("rounds each line before summing and omits от when nothing counts", () => {
    const fractionalItem: CatalogItem = {
      code: "FRAC",
      titleBg: "Fractional row",
      unit: "m2",
      laborPriceKind: "priced",
      visibility: "public",
      section: "tile",
      amountMinor: 3500,
    };
    const line = materializeLine({
      item: fractionalItem,
      option: {
        id: "fracQty",
        kind: "quantity",
        catalogCode: "FRAC",
        unit: "m2",
      },
      answers: {
        ...freshStepAnswers(),
        selected: { g: ["fracQty"] },
        quantities: { fracQty: 0.333 },
      },
      index: { FRAC: fractionalItem },
      labels,
    });
    expect(line?.roundedMinor).toBe(Math.round(3500 * 0.333));
    const emptyTotal = computeTotal(
      [
        {
          label: "Badge only",
          badge: {
            variant: "inspection",
            label: labels.catalog.inspectionRequired,
          },
          countsTowardTotal: false,
        },
      ],
      {
        totalLabelBg: "Total",
        emptyTotalBg: "Empty",
        noCountingTotalBg: "Inspection",
        hasAnySelection: false,
        labels,
      },
    );
    expect(emptyTotal.value).toBe("Empty");
    expect(emptyTotal.value).not.toContain(labels.catalog.prefixFrom.trim());
  });
});

describe("summary — computeTotal empty states", () => {
  // spec: C8-15
  it("shows inspection copy when selections exist but no line counts", () => {
    const total = computeTotal([], {
      totalLabelBg: "Ориентировъчна цена",
      emptyTotalBg: "Няма избор",
      noCountingTotalBg: "Цената се уточнява при оглед",
      hasAnySelection: true,
      labels,
    });
    expect(total.value).toBe("Цената се уточнява при оглед");
  });

  // spec: C10-9
  it("shows no-selection copy when nothing is selected and no line counts", () => {
    const total = computeTotal([], {
      totalLabelBg: "Ориентировъчна цена",
      emptyTotalBg: "Няма избор",
      noCountingTotalBg: "Цената се уточнява при оглед",
      hasAnySelection: false,
      labels,
    });
    expect(total.value).toBe("Няма избор");
  });
});

describe("summary — buildSummaryViewModel path filter", () => {
  // spec: C4.2-7
  it("ignores commits on hidden paths", () => {
    const branch = calculatorContractFixture();
    const committed = {
      materialPick: {
        ...freshStepAnswers(),
        selected: { material: ["pickRaised"] },
      },
      raisedOnly: {
        ...freshStepAnswers(),
        selected: { raisedGroup: ["raisedA"] },
      },
      tilesOnly: {
        ...freshStepAnswers(),
        selected: { tilesGroup: ["tileA"] },
      },
    };
    const view = buildSummaryViewModel({
      branch,
      visibleSteps: filterVisibleSteps(branch.steps, committed),
      committed,
      index: calculatorCatalogIndex(),
      labels,
    });
    const lineLabels = view.lines.map((line) => line.label);
    expect(lineLabels).toContain("Raised path only");
    expect(lineLabels).not.toContain("Tile laying");
  });
});

function debrisAnswersWithQuantity(quantity: number | undefined) {
  const step = debrisPromptStep();
  const group = step.groups[0];
  const walls = group?.options[0];
  if (group === undefined || walls === undefined) {
    throw new Error("missing debris fixture");
  }
  return {
    step,
    group,
    answers: setQuantity({
      step,
      optionId: walls.id,
      group,
      value: quantity,
      prev: {
        ...freshStepAnswers(),
        selected: { [group.id]: [walls.id] },
      },
    }),
  };
}

function debrisStepLines(
  step: ReturnType<typeof debrisPromptStep>,
  answers: ReturnType<typeof freshStepAnswers>,
) {
  return collectStepLines({ step, answers, index: contractIndex, labels });
}

function expectDebrisLineAbsent(
  step: ReturnType<typeof debrisPromptStep>,
  answers: ReturnType<typeof freshStepAnswers>,
): void {
  expect(
    debrisStepLines(step, answers).some((line) => line.label === "Debris haul"),
  ).toBe(false);
}

function expectPrunedDebrisPrompt(
  step: ReturnType<typeof debrisPromptStep>,
  group: ReturnType<typeof debrisAnswersWithQuantity>["group"],
  answers: ReturnType<typeof freshStepAnswers>,
): void {
  const withYes = setPromptAnswer({
    promptId: "debris",
    choice: "yes",
    prev: answers,
  });
  expect(
    setQuantity({
      step,
      optionId: group.options[0]?.id ?? "",
      group,
      value: undefined,
      prev: withYes,
    }).prompts?.["debris"],
  ).toBeUndefined();
  expect(
    prunePromptAnswers(step, { ...withYes, quantities: {} }).prompts?.[
      "debris"
    ],
  ).toBeUndefined();
}

describe("summary — prompts and total label", () => {
  // spec: C4.1-10
  it("collectStepLines adds the R05 debris line only after yes with watched quantity", () => {
    const { step, group, answers } = debrisAnswersWithQuantity(2);
    const debrisLine = debrisStepLines(
      step,
      setPromptAnswer({ promptId: "debris", choice: "yes", prev: answers }),
    ).find((line) => line.label === "Debris haul");
    expect(debrisLine?.badge?.variant).toBe("inspection");
    expectDebrisLineAbsent(
      step,
      setPromptAnswer({ promptId: "debris", choice: "no", prev: answers }),
    );
    const walls = group.options[0];
    if (walls === undefined) {
      throw new Error("missing walls");
    }
    expectDebrisLineAbsent(step, {
      ...freshStepAnswers(),
      selected: { [group.id]: [walls.id] },
      prompts: { debris: "yes" },
    });
    expectPrunedDebrisPrompt(step, group, answers);
  });
});

describe("summary — buildSummaryViewModel draft", () => {
  // spec: C4.2-3
  it("merges committed steps with the draft on the visible path for live totals", () => {
    const { branch, visible } = visibleTilesPath();
    const walls = quantityClearsGroupStep().groups[0]?.options[0];
    if (walls === undefined) {
      throw new Error("missing walls option");
    }
    const committed = tilesMaterialCommitted();
    const draft = {
      ...freshStepAnswers(),
      selected: { demolitionItems: [walls.id] },
      quantities: { [walls.id]: 2 },
    };
    const withoutDraft = buildSummaryViewModel({
      branch,
      visibleSteps: visible,
      committed,
      index: calculatorCatalogIndex(),
      labels,
    });
    const withDraft = buildSummaryViewModel({
      branch,
      visibleSteps: visible,
      committed,
      draftStepId: "demolition",
      draft,
      index: calculatorCatalogIndex(),
      labels,
    });
    const committedPlusDraft = buildSummaryViewModel({
      branch,
      visibleSteps: visible,
      committed: {
        ...committed,
        developedArea: {
          ...freshStepAnswers(),
          selected: { developedBand: ["bandSmall"] },
          measures: { area: 15 },
        },
      },
      draftStepId: "demolition",
      draft,
      index: calculatorCatalogIndex(),
      labels,
    });
    expect(withoutDraft.total.value).toBe(formatMinorEur(100));
    expect(withDraft.total.value).toBe(formatMinorEur(3100));
    expect(committedPlusDraft.lines.length).toBeGreaterThan(
      withDraft.lines.length,
    );
  });
});

const tariffIndex = buildCatalogIndex(loadPricingCatalog());

function patternSurchargeStepLines(
  index: typeof tariffIndex,
): ReturnType<typeof collectStepLines> {
  const step = {
    id: "format",
    questionBg: "Q",
    advance: "manual" as const,
    requiredGroups: [],
    groups: [
      {
        id: "tileFormat",
        mode: "exclusive" as const,
        min: 0,
        max: 1000,
        step: 0.1,
        options: [
          {
            id: "formatT03",
            kind: "quantity" as const,
            catalogCode: "T03",
            unit: "m2" as const,
            step: 0.1,
          },
        ],
      },
      {
        id: "layingPattern",
        mode: "exclusive" as const,
        min: 0,
        max: 1000,
        step: 1,
        options: [
          {
            id: "layDiagonal",
            kind: "choice" as const,
            titleBg: "Диагонал +20%",
            surchargePercent: 20,
          },
        ],
      },
    ],
  };
  return collectStepLines({
    step,
    answers: {
      ...freshStepAnswers(),
      selected: {
        tileFormat: ["formatT03"],
        layingPattern: ["layDiagonal"],
      },
      quantities: { formatT03: 10 },
    },
    measures: { area: 10 },
    index,
    labels,
  });
}

describe("summary — pattern surcharge", () => {
  // spec: C8-7
  it("adds a separate rounded line as percent of tile lines on the same step", () => {
    const lines = patternSurchargeStepLines(tariffIndex);
    expect(lines).toHaveLength(2);
    expect(lines[0]?.roundedMinor).toBe(35000);
    expect(lines[1]?.label).toBe("Диагонал +20%");
    expect(lines[1]?.roundedMinor).toBe(7000);
  });
});

const stairBillingRules = {
  minimumBillableMetersPerTread: 1,
  shapeSurchargePercent: { straight: 0, curved: 20, spiral: 40 },
};

function stairDimensionsAnswers(
  treadCount: number,
  treadWidthCm: number,
  shapeId: "straight" | "curved" | "spiral",
) {
  return goldenStairDimensionsAnswers(
    loadStaircaseBranch(),
    treadCount,
    treadWidthCm,
    shapeId,
  );
}

function curvedStairShapeSurchargeView() {
  const branch = loadStaircaseBranch();
  const materialStep = branch.steps.find((step) => step.id === "material");
  const materialGroup = materialStep?.groups[0];
  const tile = materialGroup?.options.find((option) => option.id === "tile");
  if (
    materialStep === undefined ||
    materialGroup === undefined ||
    tile === undefined
  ) {
    throw new Error("missing tile material");
  }
  const committed = {
    material: selectOption({
      step: materialStep,
      group: materialGroup,
      option: tile,
      prev: freshStepAnswers(),
    }),
    dimensions: stairDimensionsAnswers(10, 100, "curved"),
  };
  return {
    branch,
    view: buildSummaryViewModel({
      branch,
      visibleSteps: branch.steps,
      committed,
      index: tariffIndex,
      labels,
      stairsRules: stairBillingRules,
    }),
  };
}

describe("summary — coded choices without quantity", () => {
  const index = tariffIndex;

  // spec: C8-1
  it("omits m2 catalog lines when a coded choice has no quantity source", () => {
    const branch = loadStaircaseBranch();
    const prepStep = branch.steps.find((step) => step.id === "preparation");
    const prepGroup = prepStep?.groups.find(
      (group) => group.id === "prepItems",
    );
    const primer = prepGroup?.options.find(
      (option) => option.id === "primerP02",
    );
    const p02 = index["P02"];
    if (
      prepStep === undefined ||
      prepGroup === undefined ||
      primer === undefined ||
      p02 === undefined
    ) {
      throw new Error("missing staircase primer fixture");
    }
    const line = materializeLine({
      item: p02,
      option: primer,
      answers: freshStepAnswers(),
      index,
      labels,
    });
    expect(line).toBeUndefined();
  });
});

describe("summary — stair billing", () => {
  const index = tariffIndex;

  // spec: C8-8
  it("bills tread width below 1 m as 1 m per tread", () => {
    const item = index["D13"];
    if (item === undefined) {
      throw new Error("missing D13");
    }
    const multiplier = resolveMultiplier({
      item,
      option: {
        id: "tile",
        kind: "choice",
        catalogCode: "D13",
        quantityFrom: "treadCount",
      },
      answers: freshStepAnswers(),
      measures: { treadCount: 10, treadWidth: 0.9 },
      stairsRules: stairBillingRules,
    });
    expect(multiplier).toBe(10);
  });

  // spec: C8-8
  it("appends a shape surcharge line over the tread total", () => {
    const { branch, view } = curvedStairShapeSurchargeView();
    const treadTitle = index["D13"]?.titleBg;
    const curvedTitle = branch.steps
      .flatMap((step) => step.groups)
      .flatMap((group) => group.options)
      .find((option) => option.surchargePercent === 20)?.titleBg;
    const tread = view.lines.find((line) => line.label === treadTitle);
    const surcharge = view.lines.find((line) => line.label === curvedTitle);
    expect(tread?.roundedMinor).toBe(32000);
    expect(surcharge?.roundedMinor).toBe(6400);
  });
});
