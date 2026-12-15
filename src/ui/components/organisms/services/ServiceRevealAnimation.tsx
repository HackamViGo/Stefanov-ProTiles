/**
 * @file scroll-linked layer reveal for a service page.
 */
"use client";

import { motion } from "motion/react";
import { useRef, type CSSProperties, type ReactElement } from "react";
import type { ServiceDetailReveal } from "@/contracts/services/serviceDetailBands";
import { useRevealFinalOpacity } from "@/ui/hooks/services/revealMotion";
import {
  RevealScrollProvider,
  useRevealScrollContext,
} from "@/ui/hooks/services/RevealScrollContext";
import { MediaImage } from "../../atoms/MediaImage";
import { RevealLayer } from "../../molecules/services/RevealLayer";

type ServiceRevealAnimationProps = {
  reveal: ServiceDetailReveal;
};

function frameStyle(reveal: ServiceDetailReveal): CSSProperties {
  return {
    "--reveal-frame-w": String(reveal.frameWidth),
    "--reveal-frame-h": String(reveal.frameHeight),
    "--service-reveal-scroll-screens": String(reveal.scrollScreens),
    ...(reveal.cropHeight === undefined
      ? {}
      : { "--reveal-crop-h": String(reveal.cropHeight) }),
  } as CSSProperties;
}

function revealClassName(reveal: ServiceDetailReveal): string {
  return [
    "service-reveal service-reveal--story-aside",
    ...(reveal.cropHeight === undefined ? [] : ["service-reveal--cropped"]),
    ...(reveal.phoneAutoplaySeconds === undefined
      ? []
      : ["service-reveal--autoplay"]),
  ].join(" ");
}

type RevealFinalCrossfadeProps = {
  reveal: ServiceDetailReveal;
};

function RevealFinalCrossfade(props: RevealFinalCrossfadeProps): ReactElement {
  const { scrollYProgress, segmentSize } = useRevealScrollContext();
  const finalOpacity = useRevealFinalOpacity(
    scrollYProgress,
    props.reveal.layers.length,
    segmentSize,
  );
  const { reveal } = props;

  return (
    <>
      <motion.div
        className="service-reveal__final"
        style={{ opacity: finalOpacity }}
      >
        <MediaImage
          className="service-reveal__final-image"
          src={reveal.finalSrc}
          alt={reveal.finalAlt}
          width={reveal.frameWidth}
          height={reveal.frameHeight}
          tier="near-fold"
        />
      </motion.div>
      <MediaImage
        className="service-reveal__final-static"
        src={reveal.finalSrc}
        alt={reveal.finalAlt}
        width={reveal.frameWidth}
        height={reveal.frameHeight}
        tier="near-fold"
      />
    </>
  );
}

/**
 * Sticky scroll section: base photo, layers, final crossfade.
 *
 * @param props - Parsed reveal view model.
 */
export function ServiceRevealAnimation(
  props: ServiceRevealAnimationProps,
): ReactElement {
  const trackRef = useRef<HTMLElement>(null);
  const { reveal } = props;

  return (
    <section
      ref={trackRef}
      className={revealClassName(reveal)}
      aria-label="Tiling animation"
      style={frameStyle(reveal)}
    >
      <div className="service-reveal__track">
        <div className="service-reveal__sticky">
          <div className="service-reveal__frame">
            <div className="service-reveal__stage">
              <RevealScrollProvider trackRef={trackRef} reveal={reveal}>
                <MediaImage
                  className="service-reveal__base"
                  src={reveal.baseSrc}
                  alt={reveal.baseAlt}
                  width={reveal.frameWidth}
                  height={reveal.frameHeight}
                  tier="near-fold"
                />
                {reveal.layers.map((layer, index) => (
                  <RevealLayer
                    key={layer.src}
                    layer={layer}
                    frameWidth={reveal.frameWidth}
                    frameHeight={reveal.frameHeight}
                    index={index}
                  />
                ))}
                <RevealFinalCrossfade reveal={reveal} />
              </RevealScrollProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
