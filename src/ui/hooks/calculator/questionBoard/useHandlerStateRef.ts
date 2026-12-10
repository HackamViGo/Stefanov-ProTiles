/**
 * @file keeps the latest handler state in a ref (stable event callbacks).
 */
"use client";

import { useRef } from "react";

/**
 * Returns a ref that always points at the latest value.
 *
 * @typeParam T - Handler state shape (core, commit, branch props).
 * @param value - Latest core, commit or props slice for handlers.
 * @returns Ref updated synchronously each render.
 */
export function useHandlerStateRef<T>(value: T): { readonly current: T } {
  const ref = useRef(value);
  // WHY: latest-ref pattern for stable useCallback handlers (#98); not read during render.
  // eslint-disable-next-line react-hooks/refs -- assignment only, never read in render
  ref.current = value;
  return ref;
}
