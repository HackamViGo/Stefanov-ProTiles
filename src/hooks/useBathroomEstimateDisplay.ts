/**
 * @file UI-LOGIC-DATA.md — loads bathroom estimate display via server action.
 */
"use client";

import { useEffect, useState } from "react";
import { fetchBathroomEstimateDisplay } from "../app/calculator/bathroomEstimateActions";
import type { BathroomEstimateCopy } from "../contracts/calculator/bathroomFlowCopy";
import type {
  BathroomEstimateDisplay,
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
} from "../contracts/calculator/types";

export type BathroomEstimateDisplayParams = {
  catalog: CalculatorCatalogSnapshot;
  estimateCopy: BathroomEstimateCopy;
  categoryId: string | null;
  step: number;
  answers: BathroomFlowAnswers;
};

/**
 * Fetches estimate display when the bathroom summary step is active.
 */
export function useBathroomEstimateDisplay(
  params: BathroomEstimateDisplayParams,
): {
  estimateDisplay: BathroomEstimateDisplay | null;
  estimateLoading: boolean;
} {
  const [estimateDisplay, setEstimateDisplay] =
    useState<BathroomEstimateDisplay | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);

  const { catalog, estimateCopy, categoryId, step, answers } = params;

  useEffect(() => {
    if (categoryId !== "bathroom" || step < 3) {
      setEstimateDisplay(null);
      setEstimateLoading(false);
      return;
    }
    let cancelled = false;
    setEstimateLoading(true);
    void fetchBathroomEstimateDisplay(catalog, answers, estimateCopy)
      .then((display) => {
        if (!cancelled) {
          setEstimateDisplay(display);
          setEstimateLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEstimateDisplay(null);
          setEstimateLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [answers, catalog, categoryId, estimateCopy, step]);

  return { estimateDisplay, estimateLoading };
}
