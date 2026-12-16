/**
 * @file scroll motion context for reveal layers.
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
import type { ServiceDetailReveal } from "@/contracts/services/serviceDetailBands";
import { useScrollReveal } from "./useScrollReveal";

type RevealScrollValue = {
  scrollYProgress: MotionValue<number>;
  segmentSize: number;
};

const RevealScrollContext = createContext<RevealScrollValue | null>(null);

type RevealScrollProviderProps = {
  children: ReactNode;
  trackRef: RefObject<HTMLElement | null>;
  reveal: ServiceDetailReveal;
};

/**
 * Binds scroll on `trackRef` and supplies progress to nested layers via context.
 *
 * @param props - Scroll target ref, reveal and child tree.
 */
export function RevealScrollProvider(
  props: RevealScrollProviderProps,
): ReactElement {
  const { progress, segmentSize } = useScrollReveal(
    props.trackRef,
    props.reveal,
  );
  const value: RevealScrollValue = {
    scrollYProgress: progress,
    segmentSize,
  };
  return (
    <RevealScrollContext.Provider value={value}>
      {props.children}
    </RevealScrollContext.Provider>
  );
}

/**
 * Reads reveal scroll motion from the nearest provider.
 *
 * @returns Scroll progress and segment size.
 * @throws {Error} When used outside `RevealScrollProvider`.
 */
export function useRevealScrollContext(): RevealScrollValue {
  const value = useContext(RevealScrollContext);
  if (value === null) {
    throw new Error(
      "useRevealScrollContext must be used within RevealScrollProvider",
    );
  }
  return value;
}
