/**
 * @file one animated layer in a scroll reveal.
 */
"use client";

import { motion } from "motion/react";
import type { CSSProperties, ReactElement } from "react";
import type { ServiceDetailRevealLayer } from "@/contracts/services/serviceDetailBands";
import {
  useRevealLayerOffsetY,
  useRevealLayerOpacity,
} from "@/ui/hooks/services/revealMotion";
import { useRevealScrollContext } from "@/ui/hooks/services/RevealScrollContext";
import { MediaImage } from "../../atoms/MediaImage";

type RevealLayerProps = {
  layer: ServiceDetailRevealLayer;
  frameWidth: number;
  frameHeight: number;
  index: number;
};

function toPercent(value: number, total: number): string {
  return `${String((value / total) * 100)}%`;
}

function layerStyle(
  layer: ServiceDetailRevealLayer,
  frameWidth: number,
  frameHeight: number,
): CSSProperties {
  return {
    "--reveal-layer-left": toPercent(layer.x, frameWidth),
    "--reveal-layer-top": toPercent(layer.y, frameHeight),
    "--reveal-layer-width": toPercent(layer.width, frameWidth),
    "--reveal-layer-height": toPercent(layer.height, frameHeight),
  } as CSSProperties;
}

/**
 * Renders one layer with scroll-linked fade and lift.
 *
 * @param props - Layer geometry, frame size, and scroll motion values.
 */
export function RevealLayer(props: RevealLayerProps): ReactElement {
  const { scrollYProgress, segmentSize } = useRevealScrollContext();
  const opacity = useRevealLayerOpacity(
    scrollYProgress,
    props.index,
    segmentSize,
  );
  const y = useRevealLayerOffsetY(scrollYProgress, props.index, segmentSize);
  return (
    <div
      className="service-reveal__layer"
      style={layerStyle(props.layer, props.frameWidth, props.frameHeight)}
    >
      <motion.div
        className="service-reveal__layer-motion"
        style={{ opacity, y }}
      >
        <MediaImage
          className="service-reveal__layer-image"
          src={props.layer.src}
          alt={props.layer.alt}
          width={props.layer.width}
          height={props.layer.height}
          tier="lazy"
        />
      </motion.div>
    </div>
  );
}
