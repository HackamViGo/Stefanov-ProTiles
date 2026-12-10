/**
 * @file zod schema for hub `calculator-page.json` (SPEC C10-1).
 */

import { z } from "zod";

import { CALC_BRANCH_IDS } from "../handoff/handoffPayload";

const categorySchema = z
  .object({
    id: z.enum(CALC_BRANCH_IDS),
    titleBg: z.string().min(1),
    descriptionBg: z.string().min(1),
    available: z.boolean().optional(),
  })
  .strict();

const calculatorPageSchema = z
  .object({
    heroEyebrowBg: z.string().min(1),
    heroTitleBg: z.string().min(1),
    heroLeadBg: z.string().min(1),
    pickerLabelBg: z.string().min(1),
    pickerDurationBg: z.string().min(1),
    soonBadgeBg: z.string().min(1),
    resumeBadgeBg: z.string().min(1),
    resumeTitleBg: z.string().min(1),
    resumeBodyBg: z.string().min(1),
    resumeContinueBg: z.string().min(1),
    resumeRestartBg: z.string().min(1),
    categories: z.array(categorySchema).length(4),
  })
  .strict();

/**
 * Parses hub calculator page JSON.
 *
 * @param raw - Parsed calculator-page.json.
 * @returns Validated hub document.
 */
export function parseCalculatorPage(
  raw: unknown,
): z.infer<typeof calculatorPageSchema> {
  return calculatorPageSchema.parse(raw);
}
