/**
 * @file parses content/calculator-page.json into page copy.
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { CalculatorPageViewModel } from "../../contracts/calculator/calculatorPage";

const BRANCHES: BranchId[] = ["bathroom", "interior", "exterior", "staircase"];

function requireString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`calculator-page.json ${key} must be a non-empty string`);
  }
  return value;
}

function parseCategories(
  record: Record<string, unknown>,
): CalculatorPageViewModel["copy"]["categories"] {
  if (!Array.isArray(record["categories"])) {
    throw new Error("calculator-page.json categories must be an array");
  }
  return record["categories"].map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`categories[${String(index)}] must be an object`);
    }
    const row = item as Record<string, unknown>;
    const id = row["id"];
    if (typeof id !== "string" || !BRANCHES.includes(id as BranchId)) {
      throw new Error(`categories[${String(index)}].id is invalid`);
    }
    if (typeof row["titleBg"] !== "string" || row["titleBg"].trim() === "") {
      throw new Error(`categories[${String(index)}].titleBg required`);
    }
    if (
      typeof row["descriptionBg"] !== "string" ||
      row["descriptionBg"].trim() === ""
    ) {
      throw new Error(`categories[${String(index)}].descriptionBg required`);
    }
    return {
      id: id as BranchId,
      titleBg: row["titleBg"],
      descriptionBg: row["descriptionBg"],
      enabled: row["enabled"] !== false,
    };
  });
}

function parseFinalChannels(
  record: Record<string, unknown>,
): CalculatorPageViewModel["copy"]["finalChannels"] {
  const key = (name: string): string => requireString(record, name);
  return {
    channelWhatsAppLabelBg: key("channelWhatsAppLabelBg"),
    channelViberLabelBg: key("channelViberLabelBg"),
    channelPhoneLabelBg: key("channelPhoneLabelBg"),
    channelCopyConfirmBg: key("channelCopyConfirmBg"),
    photosSendLabelBg: key("photosSendLabelBg"),
    photosChannelExtraLineBg: key("photosChannelExtraLineBg"),
    channelSummaryHeaderBg: key("channelSummaryHeaderBg"),
    channelSummaryTotalBg: key("channelSummaryTotalBg"),
  };
}

/**
 * Parses calculator page JSON into copy props.
 *
 * @param raw - Parsed calculator-page.json.
 * @returns Page copy for the template.
 * @throws When the root value is not an object or a required string field is missing.
 */
export function parseCalculatorPageCopy(
  raw: unknown,
): CalculatorPageViewModel["copy"] {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator-page.json must be an object");
  }
  const record = raw as Record<string, unknown>;
  const str = (name: string): string => requireString(record, name);
  return {
    heroEyebrowBg: str("heroEyebrowBg"),
    heroTitleBg: str("heroTitleBg"),
    heroLeadBg: str("heroLeadBg"),
    pickerLabelBg: str("pickerLabelBg"),
    pickerDurationBg: str("pickerDurationBg"),
    offerShortcutLabelBg: str("offerShortcutLabelBg"),
    offerBarJumpLabelBg: str("offerBarJumpLabelBg"),
    offerBarEmptyTotalBg: str("offerBarEmptyTotalBg"),
    offerMoreLinesSuffixBg: str("offerMoreLinesSuffixBg"),
    freeVisitLabelBg: str("freeVisitLabelBg"),
    freeVisitHref: str("freeVisitHref"),
    quantityErrorBg: str("quantityErrorBg"),
    backLabelBg: str("backLabelBg"),
    nextLabelBg: str("nextLabelBg"),
    offerJumpLabelBg: str("offerJumpLabelBg"),
    stepProgressAnnounceBg: str("stepProgressAnnounceBg"),
    categories: parseCategories(record),
    finalChannels: parseFinalChannels(record),
  };
}
