/**
 * @file unit tests for not-found Data parsing.
 */

import { describe, expect, it } from "vitest";
import { parseNotFoundPage } from "@/logic/site/parseNotFoundPage";

describe("parseNotFoundPage", () => {
  it("parses required strings", () => {
    const parsed = parseNotFoundPage({
      title: "Title",
      message: "Message",
      homeLabel: "Home",
      homeHref: "/",
    });
    expect(parsed).toEqual({
      title: "Title",
      message: "Message",
      homeLabel: "Home",
      homeHref: "/",
    });
  });

  it("rejects empty title", () => {
    expect(() =>
      parseNotFoundPage({
        title: " ",
        message: "Message",
        homeLabel: "Home",
        homeHref: "/",
      }),
    ).toThrow(/title/);
  });
});
