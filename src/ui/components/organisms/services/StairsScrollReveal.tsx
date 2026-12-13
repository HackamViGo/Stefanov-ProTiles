/**
 * @file scroll-linked tile reveal for the stairs service page.
 */
"use client";

import { motion } from "motion/react";
import { useRef, type CSSProperties, type ReactElement } from "react";
import type { ServiceDetailStairsReveal } from "@/contracts/services/serviceDetailPage";
import { useStairsRevealFinalOpacity } from "@/ui/hooks/services/stairsRevealMotion";
import {
  StairsRevealScrollProvider,
  useStairsRevealScrollContext,
} from "@/ui/hooks/services/StairsRevealScrollContext";
import { MediaImage } from "../../atoms/MediaImage";
import { StairsRevealStepLayer } from "../../molecules/services/StairsRevealStepLayer";

type StairsScrollRevealProps = {
  reveal: ServiceDetailStairsReveal;
};

function frameStyle(reveal: ServiceDetailStairsReveal): CSSProperties {
  return {
    "--stairs-frame-w": String(reveal.frameWidth),
    "--stairs-frame-h": String(reveal.frameHeight),
    "--stairs-reveal-scroll-screens": String(reveal.scrollScreens),
  } as CSSProperties;
}

type StairsRevealFinalCrossfadeProps = {
  reveal: ServiceDetailStairsReveal;
};

function StairsRevealFinalCrossfade(
  props: StairsRevealFinalCrossfadeProps,
): ReactElement {
  const { scrollYProgress, segmentSize } = useStairsRevealScrollContext();
  const finalOpacity = useStairsRevealFinalOpacity(
    scrollYProgress,
    props.reveal.steps.length,
    segmentSize,
  );
  const { reveal } = props;

  return (
    <>
      <motion.div
        className="stairs-reveal__final"
        style={{ opacity: finalOpacity }}
      >
        <MediaImage
          className="stairs-reveal__final-image"
          src={reveal.finalSrc}
          alt={reveal.finalAlt}
          width={reveal.frameWidth}
          height={reveal.frameHeight}
          tier="near-fold"
        />
      </motion.div>
      <MediaImage
        className="stairs-reveal__final-static"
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
 * Sticky scroll section: base photo, seven tile layers, final crossfade.
 *
 * @param props - Parsed stairs reveal view model.
 */
export function StairsScrollReveal(
  props: StairsScrollRevealProps,
): ReactElement {
  const trackRef = useRef<HTMLElement>(null);
  const { reveal } = props;

  return (
    <section
      ref={trackRef}
      className="stairs-reveal stairs-reveal--story-aside"
      aria-label="Stairs tiling animation"
      style={frameStyle(reveal)}
    >
      <div className="stairs-reveal__track">
        <div className="stairs-reveal__sticky">
          <div className="stairs-reveal__frame">
            <div className="stairs-reveal__stage">
              <StairsRevealScrollProvider trackRef={trackRef}>
                <MediaImage
                  className="stairs-reveal__base"
                  src={reveal.baseSrc}
                  alt={reveal.baseAlt}
                  width={reveal.frameWidth}
                  height={reveal.frameHeight}
                  tier="near-fold"
                />
                {reveal.steps.map((step, index) => (
                  <StairsRevealStepLayer
                    key={step.src}
                    step={step}
                    frameWidth={reveal.frameWidth}
                    frameHeight={reveal.frameHeight}
                    index={index}
                  />
                ))}
                <StairsRevealFinalCrossfade reveal={reveal} />
              </StairsRevealScrollProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
