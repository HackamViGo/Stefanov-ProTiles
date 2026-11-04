/**
 * @file DESIGN-SYSTEM.md — matches desktop nav breakpoint in site/header.css.
 */
"use client";

import { useEffect, useState } from "react";

/** Desktop navigation from 1024px. */
const MOBILE_HEADER_NAV_MEDIA = "(max-width: 1023px)";

/**
 * Reports whether the mobile header layout is active.
 *
 * @returns True below 1024px width.
 */
export function useMobileHeaderNav(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_HEADER_NAV_MEDIA);
    const sync = (): void => {
      setIsMobile(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
    };
  }, []);

  return isMobile;
}
