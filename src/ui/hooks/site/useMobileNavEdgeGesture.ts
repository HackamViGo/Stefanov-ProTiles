/**
 * @file left-edge swipe and horizontal drag to open/close the mobile drawer.
 */
"use client";

import { useEffect, type RefObject } from "react";

const OPEN_DRAG_PX = 44;
const CLOSE_DRAG_PX = 52;

function isDrawerInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return (
    target.closest(
      "a, button, input, select, textarea, [role='menuitem'], [role='menuitemradio']",
    ) !== null
  );
}

/** Width of the left-edge swipe zone: 5% of the screen, 18 to 36 px. */
function edgeZonePx(): number {
  return Math.min(36, Math.max(18, window.innerWidth * 0.05));
}

// WHY: no overlay element sits on the page, so nothing is blocked; the swipe
// is read from passive touch listeners on the document (C13-5).
function bindEdgeOpenGesture(open: boolean, onOpen: () => void): () => void {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  const onTouchStart = (event: TouchEvent): void => {
    const touch = event.touches[0];
    tracking =
      !open &&
      event.touches.length === 1 &&
      touch !== undefined &&
      touch.clientX <= edgeZonePx();
    if (tracking && touch !== undefined) {
      startX = touch.clientX;
      startY = touch.clientY;
    }
  };

  const onTouchMove = (event: TouchEvent): void => {
    const touch = event.touches[0];
    if (!tracking || touch === undefined) return;
    const dx = touch.clientX - startX;
    const dy = Math.abs(touch.clientY - startY);
    if (dx >= OPEN_DRAG_PX && dx > dy) {
      tracking = false;
      onOpen();
    }
  };

  const stop = (): void => {
    tracking = false;
  };

  const options = { passive: true } as const;
  document.addEventListener("touchstart", onTouchStart, options);
  document.addEventListener("touchmove", onTouchMove, options);
  document.addEventListener("touchend", stop, options);
  document.addEventListener("touchcancel", stop, options);

  return () => {
    document.removeEventListener("touchstart", onTouchStart);
    document.removeEventListener("touchmove", onTouchMove);
    document.removeEventListener("touchend", stop);
    document.removeEventListener("touchcancel", stop);
  };
}

function bindDrawerCloseGesture(
  drawer: HTMLElement,
  open: boolean,
  onClose: () => void,
): () => void {
  let startX = 0;
  let tracking = false;

  const onPointerDown = (event: PointerEvent): void => {
    if (!open) return;
    if (isDrawerInteractiveTarget(event.target)) return;
    startX = event.clientX;
    tracking = true;
    drawer.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!tracking || !open) return;
    if (event.clientX - startX <= -CLOSE_DRAG_PX) {
      onClose();
      tracking = false;
      drawer.releasePointerCapture(event.pointerId);
    }
  };

  const end = (event: PointerEvent): void => {
    if (!tracking) return;
    tracking = false;
    if (drawer.hasPointerCapture(event.pointerId)) {
      drawer.releasePointerCapture(event.pointerId);
    }
  };

  drawer.addEventListener("pointerdown", onPointerDown);
  drawer.addEventListener("pointermove", onPointerMove);
  drawer.addEventListener("pointerup", end);
  drawer.addEventListener("pointercancel", end);

  return () => {
    drawer.removeEventListener("pointerdown", onPointerDown);
    drawer.removeEventListener("pointermove", onPointerMove);
    drawer.removeEventListener("pointerup", end);
    drawer.removeEventListener("pointercancel", end);
  };
}

/**
 * Wires a left-edge touch swipe on the document (open) and a drag on the drawer (close).
 *
 * @param params - Open state, refs, and callbacks; no-op when disabled.
 */
export function useMobileNavEdgeGesture(params: {
  enabled: boolean;
  open: boolean;
  drawerRef: RefObject<HTMLElement | null>;
  onOpenAction: () => void;
  onCloseAction: () => void;
}): void {
  const { enabled, open, drawerRef, onOpenAction, onCloseAction } = params;

  useEffect(() => {
    if (!enabled) return undefined;
    const unbindEdge = bindEdgeOpenGesture(open, onOpenAction);
    const drawer = drawerRef.current;
    const unbindDrawer = drawer
      ? bindDrawerCloseGesture(drawer, open, onCloseAction)
      : undefined;

    return () => {
      unbindEdge();
      unbindDrawer?.();
    };
  }, [enabled, open, drawerRef, onOpenAction, onCloseAction]);
}
