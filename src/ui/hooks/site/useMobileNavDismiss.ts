/**
 * @file closes the mobile nav on Escape or outside pointer.
 */
"use client";

import { useEffect } from "react";

/**
 * While the mobile menu is open, Escape and outside clicks call onClose.
 *
 * @param enabled - Whether mobile header layout is active.
 * @param open - Whether the mobile navigation panel is visible.
 * @param menuId - DOM id of the panel element for hit testing.
 * @param onClose - Callback invoked when the menu should close.
 */
export function useMobileNavDismiss(
  enabled: boolean,
  open: boolean,
  menuId: string,
  onClose: () => void,
): void {
  useEffect(() => {
    if (!enabled || !open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const panel = document.getElementById(menuId);
      if (
        panel?.contains(target) ||
        // WHY: the toggle closes the menu itself; closing here too would let its click reopen it.
        target.closest(".header-menu-toggle") !== null
      ) {
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.body.classList.add("mobile-nav-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.body.classList.remove("mobile-nav-open");
    };
  }, [enabled, open, onClose, menuId]);
}
