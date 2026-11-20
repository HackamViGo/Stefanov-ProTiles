/**
 * @file scroll motion context for stairs reveal step layers.
 */
"use client";

import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react";
import type { MotionValue } from "motion/react";

type StairsRevealScrollValue = {
  scrollYProgress: MotionValue<number>;
  segmentSize: number;
};

const StairsRevealScrollContext = createContext<StairsRevealScrollValue | null>(
  null,
);

type StairsRevealScrollProviderProps = {
  children: ReactNode;
  scrollYProgress: MotionValue<number>;
  segmentSize: number;
};

/**
 * Supplies scroll progress to nested step layers (avoids non-serializable props).
 *
 * @param props - Motion values and child tree.
 */
export function StairsRevealScrollProvider(
  props: StairsRevealScrollProviderProps,
): ReactElement {
  const value: StairsRevealScrollValue = {
    scrollYProgress: props.scrollYProgress,
    segmentSize: props.segmentSize,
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
