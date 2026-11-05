/**
 * @file UI-LOGIC-DATA.md — validates content/calculator/bathroom.json.
 */

import type { BathroomFlowCopyViewModel } from "../../contracts/calculator/bathroomFlowCopy";
import { assertNonEmptyString } from "../marketing/assertContentStrings";

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parseChoices(
  raw: unknown,
  path: string,
): BathroomFlowCopyViewModel["steps"]["floorBand"]["choices"] {
  if (!Array.isArray(raw)) {
    throw new Error(`${path} must be an array`);
  }
  return raw.map((entry, index) => {
    assertRecord(entry, `${path}[${String(index)}]`);
    const record = entry;
    assertNonEmptyString(record["id"], `${path}[${String(index)}].id`);
    assertNonEmptyString(
      record["titleBg"],
      `${path}[${String(index)}].titleBg`,
    );
    assertNonEmptyString(
      record["descriptionBg"],
      `${path}[${String(index)}].descriptionBg`,
    );
    return {
      id: record["id"],
      titleBg: record["titleBg"],
      descriptionBg: record["descriptionBg"],
    };
  });
}

function parseStep(
  raw: unknown,
  path: string,
): {
  titleBg: string;
  choices: BathroomFlowCopyViewModel["steps"]["floorBand"]["choices"];
} {
  assertRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["titleBg"], `${path}.titleBg`);
  return {
    titleBg: record["titleBg"],
    choices: parseChoices(record["choices"], `${path}.choices`),
  };
}

function parseSummary(
  raw: unknown,
): BathroomFlowCopyViewModel["steps"]["summary"] {
  assertRecord(raw, "calculator/bathroom.json steps.summary");
  const summaryRaw = raw;
  const summaryKeys = [
    "titleBg",
    "subtotalLabelBg",
    "tableHeaderPositionBg",
    "tableHeaderLaborBg",
    "quotationNoticeBg",
    "estimateLoadingBg",
    "contactsHref",
    "contactsButtonBg",
  ] as const;
  const summary: BathroomFlowCopyViewModel["steps"]["summary"] = {
    titleBg: "",
    subtotalLabelBg: "",
    tableHeaderPositionBg: "",
    tableHeaderLaborBg: "",
    quotationNoticeBg: "",
    estimateLoadingBg: "",
    contactsHref: "",
    contactsButtonBg: "",
  };
  for (const key of summaryKeys) {
    const value = summaryRaw[key];
    assertNonEmptyString(
      value,
      `calculator/bathroom.json steps.summary.${key}`,
    );
    summary[key] = value;
  }
  return summary;
}

function parseNav(raw: unknown): BathroomFlowCopyViewModel["nav"] {
  assertRecord(raw, "calculator/bathroom.json nav");
  const navRaw = raw;
  assertNonEmptyString(navRaw["backBg"], "calculator/bathroom.json nav.backBg");
  assertNonEmptyString(navRaw["nextBg"], "calculator/bathroom.json nav.nextBg");
  assertNonEmptyString(
    navRaw["restartBg"],
    "calculator/bathroom.json nav.restartBg",
  );
  return {
    backBg: navRaw["backBg"],
    nextBg: navRaw["nextBg"],
    restartBg: navRaw["restartBg"],
  };
}

function parseEstimate(raw: unknown): BathroomFlowCopyViewModel["estimate"] {
  assertRecord(raw, "calculator/bathroom.json estimate");
  const estimateRaw = raw;
  assertNonEmptyString(
    estimateRaw["disclaimerBg"],
    "calculator/bathroom.json estimate.disclaimerBg",
  );
  assertNonEmptyString(
    estimateRaw["demolitionSkipLabelBg"],
    "calculator/bathroom.json estimate.demolitionSkipLabelBg",
  );
  return {
    disclaimerBg: estimateRaw["disclaimerBg"],
    demolitionSkipLabelBg: estimateRaw["demolitionSkipLabelBg"],
  };
}

/**
 * Parses bathroom.json after required-field checks.
 *
 * @param raw - Parsed bathroom.json.
 * @returns Bathroom flow copy for the calculator workspace.
 */
export function parseBathroomFlow(raw: unknown): BathroomFlowCopyViewModel {
  assertRecord(raw, "calculator/bathroom.json");
  const root = raw;
  assertNonEmptyString(root["id"], "calculator/bathroom.json id");
  assertNonEmptyString(root["titleBg"], "calculator/bathroom.json titleBg");
  assertNonEmptyString(
    root["descriptionBg"],
    "calculator/bathroom.json descriptionBg",
  );

  assertRecord(root["steps"], "calculator/bathroom.json steps");
  const stepsRaw = root["steps"];

  return {
    id: root["id"],
    titleBg: root["titleBg"],
    descriptionBg: root["descriptionBg"],
    steps: {
      floorBand: parseStep(
        stepsRaw["floorBand"],
        "calculator/bathroom.json steps.floorBand",
      ),
      tilePackage: parseStep(
        stepsRaw["tilePackage"],
        "calculator/bathroom.json steps.tilePackage",
      ),
      summary: parseSummary(stepsRaw["summary"]),
    },
    nav: parseNav(root["nav"]),
    estimate: parseEstimate(root["estimate"]),
  };
}
