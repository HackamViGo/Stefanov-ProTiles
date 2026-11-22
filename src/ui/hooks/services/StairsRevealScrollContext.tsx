/**
 * @file scroll motion context for stairs reveal step layers.
 */
"use client";

import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import type { MotionValue } from "motion/react";
import { useStairsScrollReveal } from "./useStairsScrollReveal";

type StairsRevealScrollValue = {
  scrollYProgress: MotionValue<number>;
  segmentSize: number;
};

const StairsRevealScrollContext = createContext<StairsRevealScrollValue | null>(
  null,
);

type StairsRevealScrollProviderProps = {
  children: ReactNode;
  trackRef: RefObject<HTMLElement | null>;
};

/**
 * Binds scroll on `trackRef` and supplies progress to nested step layers via context.
 *
 * @param props - Scroll target ref and child tree.
 */
export function StairsRevealScrollProvider(
  props: StairsRevealScrollProviderProps,
): ReactElement {
  const { scrollYProgress, segmentSize } = useStairsScrollReveal(
    props.trackRef,
  );
  const value: StairsRevealScrollValue = {
    scrollYProgress,
    segmentSize,
  };
  return (
    <StairsRevealScrollContext.Provider value={value}>
      {props.children}
    </StairsRevealScrollContext.Provider>
  );
}

/**
 * Reads stairs reveal scroll motion from the nearest provider.
 *
 * @returns Scroll progress and segment size.
 * @throws {Error} When used outside `StairsRevealScrollProvider`.
 */
export function useStairsRevealScrollContext(): StairsRevealScrollValue {
  const value = useContext(StairsRevealScrollContext);
  if (value === null) {
    throw new Error(
      "useStairsRevealScrollContext must be used within StairsRevealScrollProvider",
    );
  }
  return value;
}
