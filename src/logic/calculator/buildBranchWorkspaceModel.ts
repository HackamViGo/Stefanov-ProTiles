/**
 * @file enriches branch JSON options with catalog price hints (SPEC C8-4, C10-3).
 */

import { buildPriceLabel } from "../../contracts/pricing/buildPriceLabel";
import type { PricingDisplayLabels } from "../../contracts/pricing/displayLabelsSchema";
import {
  resolveLineLabel,
  type CatalogIndex,
} from "../../contracts/calculator/catalog";
import type {
  BranchWorkspaceModel,
  QuestionBoardWorkspaceStep,
} from "../../contracts/calculator/questionBoardViewModel";
import type {
  BranchDocument,
  BranchGroup,
  BranchOption,
} from "../../contracts/calculator/types";

function enrichOption(
  option: BranchOption,
  index: CatalogIndex,
  labels: PricingDisplayLabels,
): QuestionBoardWorkspaceStep["groups"][number]["options"][number] {
  const view: QuestionBoardWorkspaceStep["groups"][number]["options"][number] =
    {
      id: option.id,
      kind: option.kind,
      title: resolveLineLabel(option, index),
    };
  if (option.descriptionBg !== undefined) {
    view.description = option.descriptionBg;
  }
  if (option.unit !== undefined) {
    view.unitLabel = labels.units[option.unit];
  }
  if (option.catalogCode !== undefined) {
    const item = index[option.catalogCode];
    if (item !== undefined) {
      const cell = buildPriceLabel(item, labels);
      if (cell.mode === "amount") {
        view.priceHint = cell.text;
      } else if (cell.mode === "badge") {
        view.badgeVariant = cell.variant;
        view.badgeLabel = cell.label;
      } else {
        view.priceHint = cell.text;
        view.badgeVariant = cell.variant;
        view.badgeLabel = cell.label;
      }
    }
  }
  return view;
}

function enrichGroup(
  group: BranchGroup,
  index: CatalogIndex,
  labels: PricingDisplayLabels,
): QuestionBoardWorkspaceStep["groups"][number] {
  return {
    id: group.id,
    ...(group.titleBg !== undefined ? { titleBg: group.titleBg } : {}),
    mode: group.mode,
    options: group.options.map((option) => enrichOption(option, index, labels)),
  };
}

/**
 * Builds the branch workspace view model with catalog hints on options.
 *
 * @param branch - Parsed branch document.
 * @param index - Catalog rows by code.
 * @param labels - Pricing display labels.
 * @returns Enriched steps for QuestionBoard rendering.
 */
export function buildBranchWorkspaceModel(
  branch: BranchDocument,
  index: CatalogIndex,
  labels: PricingDisplayLabels,
): BranchWorkspaceModel {
  const steps = branch.steps.map((step) => ({
    id: step.id,
    questionBg: step.questionBg,
    ...(step.hintBg !== undefined ? { hintBg: step.hintBg } : {}),
    advance: step.advance,
    groups: step.groups.map((group) => enrichGroup(group, index, labels)),
  }));
  return { steps };
}
