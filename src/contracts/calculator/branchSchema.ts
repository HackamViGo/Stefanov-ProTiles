/**
 * @file zod schema for content/calculator branch JSON (SPEC §4–5, §10).
 */

import { z } from "zod";

import { CATALOG_UNITS } from "../pricing/catalogKinds";
import {
  CALC_BRANCH_IDS,
  handoffFinalBgSchema,
} from "../handoff/handoffPayload";

export const EXTERIOR_PATHS = ["tiles", "raised", "stone"] as const;

type QuantityCatalogUnit = Exclude<
  (typeof CATALOG_UNITS)[number],
  "fixed" | "percent"
>;

function isQuantityCatalogUnit(
  unit: (typeof CATALOG_UNITS)[number],
): unit is QuantityCatalogUnit {
  return unit !== "fixed" && unit !== "percent";
}

const QUANTITY_UNITS = CATALOG_UNITS.filter(isQuantityCatalogUnit);

const quantityUnitSchema = z.enum(
  QUANTITY_UNITS as [QuantityCatalogUnit, ...QuantityCatalogUnit[]],
);

const escapeEffectSchema = z.enum(["add_inspection_line", "skip_to_final"]);

export const branchEscapeSchema = z
  .object({
    id: z.string().min(1),
    labelBg: z.string().min(1),
    lineLabelBg: z.string().min(1),
    effect: escapeEffectSchema,
  })
  .strict();

const optionBaseSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(["choice", "quantity"]),
    titleBg: z.string().min(1).optional(),
    descriptionBg: z.string().min(1).optional(),
    catalogCode: z.string().min(1).optional(),
    path: z.enum(EXTERIOR_PATHS).optional(),
    unit: quantityUnitSchema.optional(),
    measureId: z.string().min(1).optional(),
    measureValue: z.number().positive().optional(),
    quantityFrom: z.string().min(1).optional(),
    clearsGroup: z.literal(true).optional(),
  })
  .strict();

export const branchOptionSchema = optionBaseSchema.superRefine(
  (option, ctx) => {
    const hasCatalog = option.catalogCode !== undefined;
    if (hasCatalog && option.titleBg !== undefined) {
      ctx.addIssue({
        code: "custom",
        message: "catalog options must not carry titleBg",
        path: ["titleBg"],
      });
    }
    if (!hasCatalog && option.titleBg === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "non-catalog options require titleBg",
        path: ["titleBg"],
      });
    }
    if (option.kind === "quantity" && option.unit === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "quantity options require unit",
        path: ["unit"],
      });
    }
    if (option.measureValue !== undefined && option.measureId === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "measureValue requires measureId",
        path: ["measureId"],
      });
    }
  },
);

const groupWithDefaults = z
  .object({
    id: z.string().min(1),
    titleBg: z.string().min(1).optional(),
    mode: z.enum(["exclusive", "multiple"]),
    min: z.number().nonnegative().optional(),
    max: z.number().positive().optional(),
    step: z.number().positive().optional(),
    requireEveryQuantity: z.literal(true).optional(),
    options: z.array(branchOptionSchema).min(1),
  })
  .strict()
  .transform((group) => ({
    ...group,
    min: group.min ?? 0,
    max: group.max ?? 1000,
    step: group.step ?? 1,
  }));

export const branchGroupSchema = groupWithDefaults;

export const branchStepSchema = z
  .object({
    id: z.string().min(1),
    questionBg: z.string().min(1),
    advance: z.enum(["auto", "manual"]),
    requiredGroups: z.array(z.string().min(1)),
    groups: z.array(branchGroupSchema).min(1),
    escape: branchEscapeSchema.optional(),
    path: z.enum(EXTERIOR_PATHS).optional(),
  })
  .strict();

/** Branch final copy; `inquiryCtaBg` is The Hook CTA label (SPEC C9.2-1). */
const finalCopySchema = handoffFinalBgSchema
  .extend({
    inquiryCtaBg: z.string().min(1),
    emptyOfferBg: z.string().min(1),
    restartBg: z.string().min(1),
  })
  .strict();

const finalLayoutSchema = z
  .object({
    readyBadgeBg: z.string().min(1),
    includedToggleBg: z.string().min(1),
    afterToggleBg: z.string().min(1),
  })
  .strict();

const branchChromeSchema = z
  .object({
    backLabelBg: z.string().min(1),
    nextLabelBg: z.string().min(1),
    offerJumpLabelBg: z.string().min(1),
    stepProgressAnnounceBg: z.string().min(1),
    quantityErrorBg: z.string().min(1),
    offerBarJumpLabelBg: z.string().min(1),
    offerBarEmptyTotalBg: z.string().min(1),
    offerMoreLinesSuffixBg: z.string().min(1),
    finalLayout: finalLayoutSchema,
  })
  .strict();

export const branchDocumentSchema = branchChromeSchema
  .extend({
    id: z.enum(CALC_BRANCH_IDS),
    titleBg: z.string().min(1),
    finalBg: finalCopySchema,
    steps: z.array(branchStepSchema).min(1),
  })
  .strict();

/**
 * Parses one branch JSON document.
 *
 * @param raw - Parsed branch JSON.
 * @returns Validated branch document with group defaults applied.
 */
export function parseBranchDocument(
  raw: unknown,
): z.infer<typeof branchDocumentSchema> {
  return branchDocumentSchema.parse(raw);
}
