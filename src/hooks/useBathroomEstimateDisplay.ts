/**
 * @file UI-LOGIC-DATA.md — loads bathroom estimate display via server action.
 */
"use client";

import { useEffect, useState } from "react";
import { fetchBathroomEstimateDisplay } from "../app/calculator/bathroomEstimateActions";
import type {
  BathroomEstimateDisplay,
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
} from "../contracts/calculator/types";

/**
 * Fetches estimate display when the bathroom summary step is active.
 */
export function useBathroomEstimateDisplay(
  catalog: CalculatorCatalogSnapshot,
  categoryId: string | null,
  step: number,
  answers: BathroomFlowAnswers,
): {
  estimateDisplay: BathroomEstimateDisplay | null;
  estimateLoading: boolean;
} {
  const [estimateDisplay, setEstimateDisplay] =
    useState<BathroomEstimateDisplay | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);

  useEffect(() => {
    if (categoryId !== "bathroom" || step < 3) {
      setEstimateDisplay(null);
      setEstimateLoading(false);
      return;
    }
    let cancelled = false;
    setEstimateLoading(true);
    void fetchBathroomEstimateDisplay(catalog, answers)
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
  }, [answers, catalog, categoryId, step]);

  return { estimateDisplay, estimateLoading };
}
