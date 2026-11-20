/**
 * @file one animated tile layer in the stairs scroll reveal.
 */
"use client";

import { motion } from "motion/react";
import type { CSSProperties, ReactElement } from "react";
import type { ServiceDetailStairsRevealStep } from "@/contracts/services/serviceDetailPage";
import {
  useStairsRevealStepOffsetY,
  useStairsRevealStepOpacity,
} from "@/ui/hooks/services/stairsRevealMotion";
import { useStairsRevealScrollContext } from "@/ui/hooks/services/StairsRevealScrollContext";
import { MediaImage } from "../../atoms/MediaImage";

type StairsRevealStepLayerProps = {
  step: ServiceDetailStairsRevealStep;
  frameWidth: number;
  frameHeight: number;
  index: number;
};

function toPercent(value: number, total: number): string {
  return `${String((value / total) * 100)}%`;
}

function stepLayerStyle(
  step: ServiceDetailStairsRevealStep,
  frameWidth: number,
  frameHeight: number,
): CSSProperties {
  return {
    "--stairs-step-left": toPercent(step.x, frameWidth),
    "--stairs-step-top": toPercent(step.y, frameHeight),
    "--stairs-step-width": toPercent(step.width, frameWidth),
    "--stairs-step-height": toPercent(step.height, frameHeight),
  } as CSSProperties;
}

/**
 * Renders one step layer with scroll-linked fade and lift.
 *
 * @param props - Step geometry, frame size, and scroll motion values.
 */
export function StairsRevealStepLayer(
  props: StairsRevealStepLayerProps,
): ReactElement {
  const { scrollYProgress, segmentSize } = useStairsRevealScrollContext();
  const opacity = useStairsRevealStepOpacity(
    scrollYProgress,
    props.index,
    segmentSize,
  );
  const y = useStairsRevealStepOffsetY(
    scrollYProgress,
    props.index,
    segmentSize,
  );
  return (
    <div
      className="stairs-reveal__step"
      style={stepLayerStyle(props.step, props.frameWidth, props.frameHeight)}
    >
      <motion.div className="stairs-reveal__step-motion" style={{ opacity, y }}>
        <MediaImage
          className="stairs-reveal__step-image"
          src={props.step.src}
          alt={props.step.alt}
          width={props.step.width}
          height={props.step.height}
          tier="lazy"
        />
      </motion.div>
    </div>
  );
}
