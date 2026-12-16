/** @file Playwright helpers that measure the mobile header row (C13-3). */

import { expect, type Locator, type Page } from "@playwright/test";

/** A bounding box in CSS px, as Playwright reports it. */
export type Box = {
  /** Left edge. */
  x: number;
  /** Top edge. */
  y: number;
  /** Width. */
  width: number;
  /** Height. */
  height: number;
};

/** The boxes of the mobile header row, left to right. */
export type HeaderRow = {
  /** The ☰ menu button. */
  toggle: Box;
  /** The logo mark. */
  mark: Box;
  /** The brand name, or null when it is hidden below 360 px. */
  name: Box | null;
  /** The round handset (a link on a coarse pointer, a button on a fine one). */
  handset: Box;
  /** The „Заявете оглед“ button. */
  cta: Box;
};

async function boxOf(locator: Locator, what: string): Promise<Box> {
  await expect(locator, `${what} must be visible`).toBeVisible();
  const box = await locator.boundingBox();
  if (box === null) throw new Error(`${what} has no box`);
  return box;
}

/**
 * Reads the boxes of the mobile header row.
 *
 * @param page - Page already on a route with the header.
 * @param withName - Whether the brand name must be visible (false: must be hidden).
 * @returns The boxes of ☰, logo mark, name (null when hidden), handset and CTA.
 */
export async function readHeaderRow(
  page: Page,
  withName: boolean,
): Promise<HeaderRow> {
  const header = page.locator(".site-header");
  const toggle = await boxOf(
    header.locator(".header-menu-toggle"),
    "menu toggle",
  );
  const mark = await boxOf(header.locator(".brand__mark"), "brand mark");
  const handset = await boxOf(
    header.getByLabel("Обадете се", { exact: true }),
    "handset",
  );
  const cta = await boxOf(
    header
      .locator(".header-actions")
      .getByRole("link", { name: "Заявете оглед" }),
    "CTA",
  );
  const nameLocator = header.locator(".brand__name");
  if (!withName) {
    await expect(nameLocator).not.toBeVisible();
    return { toggle, mark, name: null, handset, cta };
  }
  return {
    toggle,
    mark,
    name: await boxOf(nameLocator, "brand name"),
    handset,
    cta,
  };
}

function intersects(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

/**
 * Asserts one row (centers within 2 px), no overlap, and the CTA inside the viewport.
 *
 * @param boxes - Boxes that must share a row and not intersect.
 * @param width - Viewport width in px.
 * @param cta - The CTA box.
 * @throws {Error} When no boxes are given or a box is missing.
 */
export function expectRow(boxes: Box[], width: number, cta: Box): void {
  const first = boxes[0];
  if (first === undefined) throw new Error("no boxes to check");
  const centerY = (b: Box): number => b.y + b.height / 2;
  for (const b of boxes) {
    expect(Math.abs(centerY(b) - centerY(first))).toBeLessThanOrEqual(2);
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      if (a === undefined || b === undefined) throw new Error("box missing");
      expect(
        intersects(a, b),
        `boxes ${String(i)} and ${String(j)} intersect at ${String(width)}px`,
      ).toBe(false);
    }
  }
  expect(cta.x + cta.width).toBeLessThanOrEqual(width);
}
