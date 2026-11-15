/**
 * @file local AVIF product image with load-tier hints (no Next re-encode).
 */

import Image, { type ImageProps } from "next/image";
import type { ReactElement } from "react";

/** Load priority for product AVIFs on a route. */
type MediaTier = "critical" | "near-fold" | "masonry" | "lazy";

type MediaImageProps = Omit<
  ImageProps,
  "preload" | "priority" | "loading" | "decoding" | "unoptimized"
> & { tier?: MediaTier };

const TIERS = {
  critical: { preload: true, decoding: "sync", fetchPriority: "high" },
  "near-fold": {
    loading: "eager",
    decoding: "async",
    fetchPriority: "auto",
  },
  masonry: { loading: "eager", decoding: "async", fetchPriority: "auto" },
  lazy: { loading: "lazy", decoding: "async", fetchPriority: "low" },
} as const satisfies Record<MediaTier, Partial<ImageProps>>;

/**
 * Renders a final AVIF via next/image without optimizer re-encoding.
 *
 * @param props - Image props plus optional load tier (default lazy).
 */
export function MediaImage({
  tier = "lazy",
  fetchPriority,
  ...props
}: MediaImageProps): ReactElement {
  return (
    <Image
      unoptimized
      {...TIERS[tier]}
      {...(fetchPriority !== undefined ? { fetchPriority } : {})}
      {...props}
    />
  );
}
