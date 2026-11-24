/**
 * @file keyboard behavior for calculator radio groups.
 */
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

const RADIO_SELECTOR = 'button[role="radio"]';

/**
 * Checks whether one calculator group renders native radio semantics.
 *
 * @param group - Group view model.
 * @param step - Active calculator Step.
 * @returns True when the group contains radio controls.
 */
export function isCalculatorRadioGroup(
  group: FlowViewModel["steps"][number]["groups"][number],
  step: FlowViewModel["steps"][number],
): boolean {
  return (
    group.mode === "exclusive" &&
    (step.advance !== "auto" ||
      group.options.some((option) => option.kind === "quantity"))
  );
}

function radioElements(container: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    container.querySelectorAll<HTMLButtonElement>(RADIO_SELECTOR),
  );
}

function updateRadioTabStops(container: HTMLElement): void {
  const radios = radioElements(container);
  const selected = radios.find(
    (radio) => radio.getAttribute("aria-checked") === "true",
  );
  const tabbable = selected ?? radios[0];
  for (const radio of radios) {
    radio.tabIndex = radio === tabbable ? 0 : -1;
  }
}

function nextRadioIndex(
  key: string,
  currentIndex: number,
  radioCount: number,
): number | null {
  if (radioCount === 0) {
    return null;
  }
  if (key === "ArrowRight" || key === "ArrowDown") {
    return (currentIndex + 1) % radioCount;
  }
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (currentIndex - 1 + radioCount) % radioCount;
  }
  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return radioCount - 1;
  }
  return null;
}

/**
 * Provides roving tab stops and arrow-key selection for one radio group.
 *
 * @param children - Current radio-group content.
 * @returns Container ref and keydown handler.
 */
export function useCalculatorRadioGroupKeyboard(children: ReactNode): {
  ref: RefObject<HTMLDivElement | null>;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
} {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current !== null) {
      updateRadioTabStops(ref.current);
    }
  }, [children]);
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      const container = ref.current;
      if (container === null) {
        return;
      }
      const radios = radioElements(container);
      const currentIndex = radios.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      if (currentIndex < 0) {
        return;
      }
      const nextIndex = nextRadioIndex(event.key, currentIndex, radios.length);
      if (nextIndex === null) {
        return;
      }
      event.preventDefault();
      const nextRadio = radios[nextIndex];
      nextRadio?.focus();
      nextRadio?.click();
    },
    [],
  );
  return { ref, onKeyDown };
}
