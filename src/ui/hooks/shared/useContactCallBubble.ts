/**
 * @file desktop phone bubble open state and dismiss handlers (K2-4).
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Holds call-button bubble visibility and outside-click / Esc dismissal.
 *
 * @returns Open flag, toggle handler, and root ref for the control group.
 */
export function useContactCallBubble() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback((): void => {
    setOpen((value) => !value);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointerDown(event: MouseEvent): void {
      const root = rootRef.current;
      if (root === null || root.contains(event.target as Node)) {
        return;
      }
      setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { open, toggle, rootRef };
}
