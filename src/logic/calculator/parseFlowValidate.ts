/**
 * @file cross-step validation for parsed calculator flows.
 */

import type {
  FlowDefinition,
  OptionDefinition,
} from "../../contracts/calculator/flow";
import type { CalculatorCatalog } from "../../contracts/calculator/catalog";

function validateOptionCatalogCode(
  option: OptionDefinition,
  catalog: CalculatorCatalog,
): void {
  const code = option.catalogCode;
  if (code === undefined) {
    return;
  }
  const catalogItem = catalog.itemsByCode[code];
  if (catalogItem === undefined) {
    throw new Error(`unknown catalog code ${code}`);
  }
  if (option.baseCatalogCode !== undefined) {
    const base = catalog.itemsByCode[option.baseCatalogCode];
    if (base === undefined) {
      throw new Error(`unknown base catalog code ${option.baseCatalogCode}`);
    }
    if (base.unit !== catalogItem.unit) {
      throw new Error(
        `baseCatalogCode ${option.baseCatalogCode} unit ${base.unit} differs from ${code} unit ${catalogItem.unit}`,
      );
    }
    if (option.quantityFrom === undefined) {
      throw new Error(
        `option ${option.id} with baseCatalogCode requires quantityFrom`,
      );
    }
  }
  if (option.kind !== "quantity" || option.unit === undefined) {
    return;
  }
  const catalogUnit = catalogItem.unit;
  if (catalogUnit !== option.unit && catalogUnit !== "fixed") {
    throw new Error(
      `unit mismatch for ${code}: ${option.unit} vs ${catalogUnit}`,
    );
  }
}

function registerTileFormatAreaMeasure(
  group: FlowDefinition["steps"][number]["groups"][number],
  measureIds: Set<string>,
): void {
  if (
    group.id === "tileFormat" &&
    group.options.some((option) => option.kind === "quantity")
  ) {
    measureIds.add("area");
  }
}

function registerStepIds(
  step: FlowDefinition["steps"][number],
  ids: Set<string>,
  measureIds: Set<string>,
): void {
  if (ids.has(step.id)) {
    throw new Error(`duplicate step id ${step.id}`);
  }
  ids.add(step.id);
  for (const group of step.groups) {
    if (ids.has(group.id)) {
      throw new Error(`duplicate group id ${group.id}`);
    }
    ids.add(group.id);
    if (step.groups.length === 2 && group.titleBg === undefined) {
      throw new Error(`group ${group.id} needs titleBg on two-group steps`);
    }
    for (const option of group.options) {
      if (ids.has(option.id)) {
        throw new Error(`duplicate option id ${option.id}`);
      }
      ids.add(option.id);
      if (option.measureId !== undefined) {
        measureIds.add(option.measureId);
      }
    }
    registerTileFormatAreaMeasure(group, measureIds);
  }
  const escape = step.escape;
  if (escape !== undefined) {
    if (ids.has(escape.id)) {
      throw new Error(`duplicate escape id ${escape.id}`);
    }
    ids.add(escape.id);
  }
}

function validateOptionsInSteps(
  steps: FlowDefinition["steps"],
  catalog: CalculatorCatalog,
): Set<string> {
  const ids = new Set<string>();
  const measureIds = new Set<string>();
  for (const step of steps) {
    registerStepIds(step, ids, measureIds);
    validateStepNudgeGroup(step);
    for (const group of step.groups) {
      for (const option of group.options) {
        validateOptionCatalogCode(option, catalog);
      }
    }
    validateStepPrompt(step, ids, catalog);
  }
  return measureIds;
}

function validateStepNudgeGroup(step: FlowDefinition["steps"][number]): void {
  const targets = [
    ...(step.nudgeGroups ?? []),
    ...(step.nudgeGroup !== undefined ? [step.nudgeGroup] : []),
  ];
  const seen = new Set<string>();
  for (const nudge of targets) {
    if (seen.has(nudge.groupId)) {
      throw new Error(
        `step ${step.id} duplicate nudge for group ${nudge.groupId}`,
      );
    }
    seen.add(nudge.groupId);
    const group = step.groups.find((entry) => entry.id === nudge.groupId);
    if (group === undefined) {
      throw new Error(
        `step ${step.id} nudge references unknown group ${nudge.groupId}`,
      );
    }
    if (step.requiredGroups.includes(nudge.groupId)) {
      throw new Error(
        `step ${step.id} nudge must not duplicate a required group`,
      );
    }
  }
}

function validateStepPrompt(
  step: FlowDefinition["steps"][number],
  ids: Set<string>,
  catalog: CalculatorCatalog,
): void {
  const prompt = step.prompt;
  if (prompt === undefined) {
    return;
  }
  for (const optionId of prompt.watch) {
    if (!ids.has(optionId)) {
      throw new Error(
        `prompt ${prompt.id} watch references unknown option ${optionId}`,
      );
    }
  }
  if (catalog.itemsByCode[prompt.yesAddsLineOf] === undefined) {
    throw new Error(
      `prompt ${prompt.id} unknown catalog code ${prompt.yesAddsLineOf}`,
    );
  }
}

function optionQuantityFromInvalid(
  option: OptionDefinition,
  measureIds: Set<string>,
): boolean {
  const from = option.quantityFrom;
  return from !== undefined && !measureIds.has(from);
}

function forEachFlowOption(
  steps: FlowDefinition["steps"],
  visit: (option: OptionDefinition) => void,
): void {
  for (const step of steps) {
    for (const group of step.groups) {
      for (const option of group.options) {
        visit(option);
      }
    }
  }
}

function validateQuantityFromRefs(
  steps: FlowDefinition["steps"],
  measureIds: Set<string>,
): void {
  forEachFlowOption(steps, (option) => {
    if (!optionQuantityFromInvalid(option, measureIds)) {
      return;
    }
    throw new Error(
      `quantityFrom ${option.quantityFrom ?? ""} is not defined in an earlier step`,
    );
  });
}

/**
 * Validates duplicate ids, catalog codes, and quantityFrom references.
 *
 * @param steps - Parsed steps.
 * @param catalog - Catalog snapshot.
 */
export function validateFlowSteps(
  steps: FlowDefinition["steps"],
  catalog: CalculatorCatalog,
): void {
  const measureIds = validateOptionsInSteps(steps, catalog);
  validateQuantityFromRefs(steps, measureIds);
}
