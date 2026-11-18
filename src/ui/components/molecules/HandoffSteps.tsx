/**
 * @file calculator inquiry progress steps on /contacts.
 */

import type { ReactElement } from "react";
import {
  handoffStepAriaCurrent,
  handoffStepIsDone,
} from "./handoffStepMarkers";

/**
 * Ordered progress steps for the calculator-to-contacts hand-off.
 *
 * @param props - Step ids and labels from Logic.
 */
export function HandoffSteps(props: {
  steps: { id: string; labelBg: string }[];
}): ReactElement {
  return (
    <ol className="handoff-steps">
      {props.steps.map((step, index) => (
        <li
          key={step.id}
          className={
            handoffStepIsDone(index)
              ? "handoff-steps__item handoff-steps__item--done"
              : handoffStepAriaCurrent(index) === "step"
                ? "handoff-steps__item handoff-steps__item--current"
                : "handoff-steps__item"
          }
          {...(handoffStepAriaCurrent(index) !== undefined
            ? { "aria-current": handoffStepAriaCurrent(index) }
            : {})}
        >
          <span className="handoff-steps__label">{step.labelBg}</span>
        </li>
      ))}
    </ol>
  );
}
