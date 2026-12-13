// Motion (scroll reveal) — Test: "use client"; motion + hook; contracts props only (ARCHITECTURE.md).
// SOURCE: src/ui/components/organisms/services/StairsScrollReveal.tsx — sticky track + crossfade.
"use client";

import { motion } from "motion/react";
import { useRef, type CSSProperties, type ReactElement } from "react";
import { useEXAMPLEScrollReveal } from "../ui/useHook";

type EXAMPLE_Reveal = {
  frameWidth: number;
  frameHeight: number;
  scrollScreens: number;
  finalSrc: string;
  finalAlt: string;
};

export function EXAMPLE_ScrollReveal(props: {
  reveal: EXAMPLE_Reveal;
}): ReactElement {
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useEXAMPLEScrollReveal(trackRef);
  const style = {
    "--stairs-frame-w": String(props.reveal.frameWidth),
    "--stairs-frame-h": String(props.reveal.frameHeight),
    "--stairs-reveal-scroll-screens": String(props.reveal.scrollScreens),
  } as CSSProperties;

  return (
    <section
      ref={trackRef}
      className="stairs-reveal stairs-reveal--story-aside"
      aria-label="EXAMPLE_REVEAL_LABEL"
      style={style}
    >
      <div className="stairs-reveal__track">
        <div className="stairs-reveal__sticky">
          <motion.div
            className="stairs-reveal__final"
            style={{ opacity: scrollYProgress }}
          >
            <img src={props.reveal.finalSrc} alt={props.reveal.finalAlt} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
