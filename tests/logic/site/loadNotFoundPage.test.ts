/**
 * @file unit tests for the not-found loader.
 */

import { describe, expect, it } from "vitest";
import { loadNotFoundPage } from "@/logic/site/loadNotFoundPage";

describe("loadNotFoundPage", () => {
  it("loads site not-found copy from Data", () => {
    const page = loadNotFoundPage();
    expect(page.title.length).toBeGreaterThan(0);
    expect(page.homeHref).toBe("/");
  });
});
