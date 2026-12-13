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

const optionalQuantityLimits = {
  min: z.number().nonnegative().optional(),
  max: z.number().positive().optional(),
  step: z.number().positive().optional(),
};

export const branchEscapeSchema = z
  .object({
    id: z.string().min(1),
    labelBg: z.string().min(1),
    lineLabelBg: z.string().min(1),
    effect: escapeEffectSchema,
  })
  .strict();

const stepPromptSchema = z
  .object({
    id: z.string().min(1),
    titleBg: z.string().min(1),
    bodyBg: z.string().min(1),
    yesBg: z.string().min(1),
    noBg: z.string().min(1),
    showWhen: z.literal("anyPositiveQuantity"),
    watch: z.array(z.string().min(1)).min(1),
    yesAddsLineOf: z.string().min(1),
  })
  .strict();

const stepNudgeGroupSchema = z
  .object({
    groupId: z.string().min(1),
    promptBg: z.string().min(1),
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
    prefillFrom: z.string().min(1).optional(),
    baseCatalogCode: z.string().min(1).optional(),
    includedInPackage: z.literal(true).optional(),
    surchargePercent: z.number().positive().optional(),
    clearsGroup: z.literal(true).optional(),
    routesToFinal: z.literal(true).optional(),
    ...optionalQuantityLimits,
  })
  .strict();

function checkPrefillKind(
  option: z.infer<typeof optionBaseSchema>,
  ctx: z.RefinementCtx,
): void {
  if (option.prefillFrom !== undefined && option.kind !== "quantity") {
    ctx.addIssue({
      code: "custom",
      message: "prefillFrom requires a quantity option",
      path: ["prefillFrom"],
    });
  }
}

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
    checkPrefillKind(option, ctx);
    if (option.measureValue !== undefined && option.measureId === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "measureValue requires measureId",
        path: ["measureId"],
      });
    }
    if (
      option.baseCatalogCode !== undefined &&
      option.catalogCode === undefined
    ) {
      ctx.addIssue({
        code: "custom",
        message: "baseCatalogCode requires catalogCode",
        path: ["baseCatalogCode"],
      });
    }
  },
);

/**
 * Default quantity step by catalog unit (SPEC C4.5-3).
 *
 * @param unit - Catalog unit for the quantity field.
 * @returns Default step increment, or undefined when the unit is absent.
 */
export function defaultQuantityStep(
  unit: QuantityCatalogUnit | undefined,
): number | undefined {
  if (unit === undefined) {
    return undefined;
  }
  if (unit === "m2" || unit === "linear_m") {
    return 0.1;
  }
  return 1;
}

/** Default quantity limits when JSON omits min and max (SPEC C4.5-3). */
export const DEFAULT_QUANTITY_MIN = 0;
export const DEFAULT_QUANTITY_MAX = 1000;

const groupWithDefaults = z
  .object({
    id: z.string().min(1),
    titleBg: z.string().min(1).optional(),
    mode: z.enum(["exclusive", "multiple"]),
    basePackage: z.literal(true).optional(),
    ...optionalQuantityLimits,
    requireEveryQuantity: z.literal(true).optional(),
    options: z.array(branchOptionSchema).min(1),
  })
  .strict()
  .transform((group) => {
    const groupMin = group.min ?? DEFAULT_QUANTITY_MIN;
    const groupMax = group.max ?? DEFAULT_QUANTITY_MAX;
    const groupStep = group.step;
    return {
      ...group,
      min: groupMin,
      max: groupMax,
      step: groupStep ?? 1,
      options: group.options.map((option) => {
        if (option.kind !== "quantity") {
          return option;
        }
        const unitStep = defaultQuantityStep(option.unit);
        return {
          ...option,
          min: option.min ?? groupMin,
          max: option.max ?? groupMax,
          step: option.step ?? groupStep ?? unitStep,
        };
      }),
    };
  });

export const branchGroupSchema = groupWithDefaults;

export const branchStepSchema = z
  .object({
    id: z.string().min(1),
    questionBg: z.string().min(1),
    hintBg: z.string().min(1).optional(),
    advance: z.enum(["auto", "manual"]),
    requiredGroups: z.array(z.string().min(1)),
    groups: z.array(branchGroupSchema).min(1),
    escape: branchEscapeSchema.optional(),
    path: z.enum(EXTERIOR_PATHS).optional(),
    prompt: stepPromptSchema.optional(),
    nudgeGroups: z.array(stepNudgeGroupSchema).min(1).optional(),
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
    chooseToContinueBg: z.string().min(1),
    offerJumpLabelBg: z.string().min(1),
    stepProgressAnnounceBg: z.string().min(1),
    quantityErrorBg: z.string().min(1),
    offerBarJumpLabelBg: z.string().min(1),
    offerBarEmptyTotalBg: z.string().min(1),
    noCountingTotalBg: z.string().min(1),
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
