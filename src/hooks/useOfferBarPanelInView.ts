/**
 * @file hides the mobile offer bar when the panel is on screen.
 */

import { useEffect, useState } from "react";

/**
 * Tracks whether `#calculator-offer-summary` intersects the viewport.
 *
 * @param enabled - Start observing while the step layout is visible.
 * @param resetKey - Re-observe when the step or offer lines change.
 * @returns True when the panel is visible (offer bar should hide).
 */
export function useOfferBarPanelInView(
  enabled: boolean,
  resetKey: number,
): boolean {
  const [panelInView, setPanelInView] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const panel = document.getElementById("calculator-offer-summary");
    if (panel === null || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry !== undefined) {
        setPanelInView(entry.isIntersecting);
      }
    });
    observer.observe(panel);
    return () => {
      observer.disconnect();
    };
  }, [enabled, resetKey]);

  return enabled ? panelInView : false;
}
