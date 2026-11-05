/**
 * @file DESIGN-SYSTEM.md — closes the mobile nav on Escape or outside pointer.
 */
"use client";

import { useEffect } from "react";

/**
 * While the mobile menu is open, Escape and outside clicks call onClose.
 */
export function useMobileNavDismiss(
  open: boolean,
  menuId: string,
  onClose: () => void,
): void {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const panel = document.getElementById(menuId);
      if (
        panel?.contains(target) ||
        target.closest(".brand--menu-toggle") !== null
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
  }, [open, onClose, menuId]);
}
