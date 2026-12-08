/**
 * @file loads one branch page and workspace model (SPEC C1-2, C3-4).
 */

import {
  buildCatalogIndex,
  stairsPricingRulesFromCatalog,
} from "../../contracts/calculator/catalog";
import type { StairsPricingRules } from "../../contracts/pricing/catalogSchema";
import { parseBranchDocument } from "../../contracts/calculator/branchSchema";
import type { BranchDocument } from "../../contracts/calculator/types";
import { readContentJson } from "../shared/readContentJson";
import { loadPricingCatalog } from "../pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../pricing/loadPricingDisplayLabels";
import type { BranchWorkspaceModel } from "../../contracts/calculator/questionBoardViewModel";
import { buildBranchWorkspaceModel } from "./buildBranchWorkspaceModel";

/**
 * Loads branch JSON and enriches options for BranchTemplate.
 *
 * @param branchId - Calculator branch id matching content file name.
 * @returns Branch document, workspace model and shared catalog context.
 */
export function loadCalculatorBranchPage(branchId: BranchDocument["id"]): {
  branch: BranchDocument;
  workspace: BranchWorkspaceModel;
  catalogIndex: ReturnType<typeof buildCatalogIndex>;
  labels: ReturnType<typeof loadPricingDisplayLabels>;
  tariffVersion: string;
  stairsRules?: StairsPricingRules;
} {
  const branch = parseBranchDocument(
    readContentJson(`content/calculator/${branchId}.json`),
  );
  const catalog = loadPricingCatalog();
  const labels = loadPricingDisplayLabels();
  const catalogIndex = buildCatalogIndex(catalog);
  const stairsRules = stairsPricingRulesFromCatalog(catalog);
  const workspace = buildBranchWorkspaceModel(branch, catalogIndex, labels);
  return {
    branch,
    workspace,
    catalogIndex,
    labels,
    tariffVersion: catalog.tariffVersion,
    ...(stairsRules !== undefined ? { stairsRules } : {}),
  };
}
