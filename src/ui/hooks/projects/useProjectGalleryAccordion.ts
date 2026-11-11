/**
 * @file accordion preview and selection for the projects gallery.
 */

"use client";

import { useCallback, useRef, useState } from "react";
import { computeNextAccordionClickState } from "./projectsGalleryStateMath";

/** Pointer and focus handlers for accordion strips. */
export type ProjectGalleryAccordionHandlers = {
  /** Records coarse vs fine pointer for tap behavior. */
  onPointerDown: (pointerType: string) => void;
  /** Expands strip preview on hover. */
  onMouseEnter: (id: string) => void;
  /** Collapses preview on pointer leave. */
  onMouseLeave: () => void;
  /** Expands strip on keyboard focus. */
  onFocus: (id: string) => void;
  /** Clears focus preview. */
  onBlur: () => void;
  /** Opens collection per touch/desktop rules. */
  onClick: (id: string) => void;
};

/**
 * Manages accordion preview and L2 selection (desktop hover vs touch 2-tap).
 *
 * @param initialSelectedId - Collection id from deep link on first paint.
 * @returns Accordion state, handlers, and selection controls.
 */
export function useProjectGalleryAccordion(initialSelectedId: string | null) {
  const [previewId, setPreviewId] = useState<string | null>(initialSelectedId);
  const [selectedState, setSelectedState] = useState<{
    id: string | null;
    epoch: number;
  }>({ id: initialSelectedId, epoch: initialSelectedId ? 1 : 0 });
  const lastPointerTypeRef = useRef("");

  const setSelectedId = useCallback((id: string | null) => {
    setSelectedState((prev) => ({
      id,
      epoch: id ? prev.epoch + 1 : prev.epoch,
    }));
  }, []);

  const isCoarsePointerDevice = useCallback((): boolean => {
    if (lastPointerTypeRef.current === "touch") return true;
    if (lastPointerTypeRef.current === "mouse") return false;
    if (typeof window.matchMedia === "function") {
      return window.matchMedia("(pointer: coarse)").matches;
    }
    return false;
  }, []);

  const onPointerDown = useCallback((pointerType: string) => {
    lastPointerTypeRef.current = pointerType;
  }, []);

  const onMouseEnter = useCallback(
    (id: string) => {
      if (!isCoarsePointerDevice()) setPreviewId(id);
    },
    [isCoarsePointerDevice],
  );

  const onMouseLeave = useCallback(() => {
    if (!isCoarsePointerDevice()) setPreviewId(null);
  }, [isCoarsePointerDevice]);

  const onFocus = useCallback(
    (id: string) => {
      if (!isCoarsePointerDevice()) setPreviewId(id);
    },
    [isCoarsePointerDevice],
  );

  const onBlur = useCallback(() => {
    setPreviewId(null);
  }, []);

  const onClick = useCallback(
    (id: string) => {
      const next = computeNextAccordionClickState({
        id,
        isTouchDevice: isCoarsePointerDevice(),
        currentPreviewId: previewId,
      });
      setPreviewId(next.previewId);
      if (next.selectedId !== null) setSelectedId(next.selectedId);
      lastPointerTypeRef.current = "";
    },
    [isCoarsePointerDevice, previewId, setSelectedId],
  );

  const closeSelection = useCallback(() => {
    setSelectedId(null);
    setPreviewId(null);
  }, [setSelectedId]);

  const handlers: ProjectGalleryAccordionHandlers = {
    onPointerDown,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onClick,
  };

  const selectedId = selectedState.id;
  const selectionSessionKey = selectedId
    ? `${selectedId}-${String(selectedState.epoch)}`
    : null;

  return {
    previewId,
    selectedId,
    selectionSessionKey,
    setSelectedId,
    closeSelection,
    handlers,
  };
}
