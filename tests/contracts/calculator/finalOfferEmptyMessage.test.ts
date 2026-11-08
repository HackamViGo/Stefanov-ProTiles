/**
 * @file final-screen empty-offer copy when routesToFinal (skip).
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import { finalOfferEmptyMessageBg } from "../../../src/contracts/calculator/finalOfferEmptyMessage";
import { makeFlow } from "./fixtures";

describe("finalOfferEmptyMessageBg", () => {
  const flow = makeFlow([
    {
      id: "area",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "band",
          mode: "exclusive",
          options: [
            {
              id: "skip",
              kind: "choice",
              titleBg: "Other",
              routesToFinal: true,
            },
          ],
        },
      ],
    },
  ]);

  const copy = {
    emptyOfferBg: "Изберете опции",
    priorityOfferBg: "Приоритетен преглед",
  };

  it("shows priority copy on skip when there is no counting content", () => {
    const answers: FlowAnswers = {
      selected: { band: ["skip"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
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

  it("keeps default empty copy when not skip", () => {
    const answers: FlowAnswers = {
      selected: {},
      quantities: {},
      escapes: [],
      prompts: {},
    };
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
    const answers: FlowAnswers = {
      selected: { band: ["skip"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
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
