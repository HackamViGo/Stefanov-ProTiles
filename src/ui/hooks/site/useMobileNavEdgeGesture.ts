/**
 * @file edge strip tap and horizontal drag to open/close the mobile drawer.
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

function bindEdgeOpenGesture(
  edge: HTMLButtonElement,
  open: boolean,
  onOpen: () => void,
): () => void {
  let startX = 0;
  let tracking = false;

  const release = (pointerId: number): void => {
    tracking = false;
    if (edge.hasPointerCapture(pointerId)) {
      edge.releasePointerCapture(pointerId);
    }
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (open) return;
    startX = event.clientX;
    tracking = true;
    edge.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!tracking || open) return;
    if (event.clientX - startX >= OPEN_DRAG_PX) {
      onOpen();
      release(event.pointerId);
    }
  };

  // WHY: a tap opens through the strip's own click (MobileNavDrawer); opening
  // on pointerup would put the backdrop under the finger and the click would
  // land on it and close the drawer again (C13-5).
  const onPointerUp = (event: PointerEvent): void => {
    if (tracking) release(event.pointerId);
  };

  edge.addEventListener("pointerdown", onPointerDown);
  edge.addEventListener("pointermove", onPointerMove);
  edge.addEventListener("pointerup", onPointerUp);
  edge.addEventListener("pointercancel", onPointerUp);

  return () => {
    edge.removeEventListener("pointerdown", onPointerDown);
    edge.removeEventListener("pointermove", onPointerMove);
    edge.removeEventListener("pointerup", onPointerUp);
    edge.removeEventListener("pointercancel", onPointerUp);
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
 * Wires pointer drag on the edge (open) and drawer (close).
 *
 * @param params - Open state, refs, and callbacks; no-op when disabled.
 */
export function useMobileNavEdgeGesture(params: {
  enabled: boolean;
  open: boolean;
  edgeRef: RefObject<HTMLButtonElement | null>;
  drawerRef: RefObject<HTMLElement | null>;
  onOpenAction: () => void;
  onCloseAction: () => void;
}): void {
  const { enabled, open, edgeRef, drawerRef, onOpenAction, onCloseAction } =
    params;

  useEffect(() => {
    if (!enabled) return undefined;
    const edge = edgeRef.current;
    if (!edge) return undefined;

    const unbindEdge = bindEdgeOpenGesture(edge, open, onOpenAction);
    const drawer = drawerRef.current;
    const unbindDrawer = drawer
      ? bindDrawerCloseGesture(drawer, open, onCloseAction)
      : undefined;

    return () => {
      unbindEdge();
      unbindDrawer?.();
    };
  }, [enabled, open, edgeRef, drawerRef, onOpenAction, onCloseAction]);
}
