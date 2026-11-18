/**
 * @file media query sync helpers used by {@link useMediaQuery}.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getMediaQueryServerSnapshot,
  getMediaQuerySnapshot,
  subscribeMediaQuery,
} from "@/ui/hooks/site/useMediaQuery";

type MatchMediaListener = () => void;

function installMatchMedia(matches: boolean) {
  const listeners = new Set<MatchMediaListener>();
  const matchMedia = vi.fn((query: string) => ({
    matches,
    media: query,
    addEventListener: (
      _type: string,
      listener: MatchMediaListener | EventListener,
    ) => {
      listeners.add(listener as MatchMediaListener);
    },
    removeEventListener: (
      _type: string,
      listener: MatchMediaListener | EventListener,
    ) => {
      listeners.delete(listener as MatchMediaListener);
    },
    dispatchEvent: () => true,
  }));
  vi.stubGlobal("window", { matchMedia });
  return { listeners, matchMedia };
}

describe("useMediaQuery sync helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns server snapshot false without window", () => {
    expect(getMediaQueryServerSnapshot()).toBe(false);
  });

  it("reads matchMedia.matches for the query", () => {
    const { matchMedia } = installMatchMedia(true);
    expect(getMediaQuerySnapshot("(min-width: 1024px)")).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith("(min-width: 1024px)");
  });

  it("subscribes and unsubscribes from media change events", () => {
    const { listeners } = installMatchMedia(false);
    const onStoreChange = vi.fn();
    const unsubscribe = subscribeMediaQuery(
      "(min-width: 1024px)",
      onStoreChange,
    );
    expect(listeners.size).toBe(1);
    unsubscribe();
    expect(listeners.size).toBe(0);
    for (const listener of listeners) {
      listener();
    }
    expect(onStoreChange).not.toHaveBeenCalled();
  });

  it("notifies when matchMedia fires change", () => {
    const { listeners } = installMatchMedia(false);
    const onStoreChange = vi.fn();
    subscribeMediaQuery("(min-width: 1024px)", onStoreChange);
    for (const listener of listeners) {
      listener();
    }
    expect(onStoreChange).toHaveBeenCalledTimes(1);
  });
});
