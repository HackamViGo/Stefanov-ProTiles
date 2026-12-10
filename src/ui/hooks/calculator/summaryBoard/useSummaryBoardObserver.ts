/**
 * @file intersection observer for SummaryBar visibility (SPEC C9.1-7).
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hides the sticky SummaryBar while the summary panel intersects the viewport.
 *
 * @param isFinal - When true, the bar stays hidden on the final screen.
 * @returns Ref callback, visibility flag and scroll helper.
 */
export function useSummaryBoardObserver(isFinal: boolean): {
  boardRef: (node: HTMLElement | null) => void;
  summaryBarHidden: boolean;
  scrollToBoard: () => void;
} {
  const [summaryBarHidden, setSummaryBarHidden] = useState(true);
  const boardElement = useRef<HTMLElement | null>(null);
  const observer = useRef<IntersectionObserver | null>(null);

  const boardRef = useCallback(
    (node: HTMLElement | null) => {
      boardElement.current = node;
      if (observer.current !== null) {
        observer.current.disconnect();
        observer.current = null;
      }
      if (node === null || isFinal) {
        return;
      }
      observer.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry === undefined) {
            return;
          }
          setSummaryBarHidden(entry.isIntersecting);
        },
        { root: null, threshold: 0.1 },
      );
      observer.current.observe(node);
    },
    [isFinal],
  );

  useEffect(
    () => () => {
      observer.current?.disconnect();
    },
    [],
  );

  return {
    boardRef,
    summaryBarHidden: isFinal ? true : summaryBarHidden,
    scrollToBoard: () => {
      boardElement.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
  };
}
