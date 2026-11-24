/**
 * @file final-screen empty-offer copy when routesToFinal (skip).
 */

import { describe, expect, it } from "vitest";
import { finalOfferEmptyMessageBg } from "../../../src/contracts/calculator/finalOfferEmptyMessage";
import {
  finalOfferMessageCopy,
  flowAnswers,
  makeFlow,
  routesToFinalExclusiveStep,
  skipToFinalEscapeFirstStep,
} from "./fixtures";

describe("finalOfferEmptyMessageBg", () => {
  const flow = makeFlow([
    routesToFinalExclusiveStep("area", "band", "skip", "auto", "Q"),
  ]);

  const copy = finalOfferMessageCopy;

  it("shows priority copy on skip when there is no counting content", () => {
    const answers = flowAnswers({ selected: { band: ["skip"] } });
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: true,
        emptyOfferBg: copy.emptyOfferBg,
        priorityOfferBg: copy.priorityOfferBg,
      }),
    ).toBe(copy.priorityOfferBg);
  });

  it("shows priority copy when an escape skips to final", () => {
    const skipFlow = makeFlow([skipToFinalEscapeFirstStep()]);
    const answers = flowAnswers({ escapes: ["skip"] });
    expect(
      finalOfferEmptyMessageBg({
        flow: skipFlow,
        answers,
        showEmptySlot: true,
        emptyOfferBg: copy.emptyOfferBg,
        priorityOfferBg: copy.priorityOfferBg,
      }),
    ).toBe(copy.priorityOfferBg);
  });

  it("keeps default empty copy when not skip", () => {
    const answers = flowAnswers();
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: true,
        emptyOfferBg: copy.emptyOfferBg,
        priorityOfferBg: copy.priorityOfferBg,
      }),
    ).toBe(copy.emptyOfferBg);
  });

  it("does not override when counting lines fill the panel", () => {
    const answers = flowAnswers({ selected: { band: ["skip"] } });
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: false,
        emptyOfferBg: copy.emptyOfferBg,
        priorityOfferBg: copy.priorityOfferBg,
      }),
    ).toBe(copy.emptyOfferBg);
  });
});
