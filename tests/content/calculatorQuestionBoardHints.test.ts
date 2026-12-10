/**
 * @file QuestionBoard step hints after owner copy trim (#102).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  loadInteriorBranch,
  loadStaircaseBranch,
} from "./loadCalculatorContent";

const removedDraftHints = [
  "Изберете формат, площ и начин на полагане.",
  "По избор — подготовка и къртене.",
  "По избор — хидроизолация, фуга, силикон и герунг.",
  "Въведете брой стъпала, ширина в см и форма на стълбата.",
  "По избор — подготовка на основата и къртене.",
  "Цокъл и импрегнант по избор.",
] as const;

const stairsBillableHint =
  "Цената е за 1 м стъпало. Стъпало под 1 м се смята като 1 м.";

describe("calculator branch JSON — step hints (#102)", () => {
  // spec: C10-8
  it("keeps legacy hints on bathroom and exterior steps", () => {
    const bathroomPath = join(
      process.cwd(),
      "content/calculator/bathroom.json",
    );
    const exteriorPath = join(
      process.cwd(),
      "content/calculator/exterior.json",
    );
    const bathroomRaw = readFileSync(bathroomPath, "utf8");
    const exteriorRaw = readFileSync(exteriorPath, "utf8");
    expect(bathroomRaw).toContain("Добавете само това, което ви трябва.");
    expect(exteriorRaw).toContain("Изберете формат и въведете площ (м²).");
  });

  // spec: C8-8
  it("drops the six draft hintBg strings and shows the stair tread billing note", () => {
    const interiorRaw = readFileSync(
      join(process.cwd(), "content/calculator/interior.json"),
      "utf8",
    );
    const staircaseRaw = readFileSync(
      join(process.cwd(), "content/calculator/staircase.json"),
      "utf8",
    );
    for (const hint of removedDraftHints) {
      expect(interiorRaw).not.toContain(hint);
      expect(staircaseRaw).not.toContain(hint);
    }

    const staircase = loadStaircaseBranch();
    const dimensions = staircase.steps.find((step) => step.id === "dimensions");
    expect(dimensions?.hintBg).toBe(stairsBillableHint);

    const interior = loadInteriorBranch();
    for (const stepId of ["formatAndArea", "preparation", "extras"] as const) {
      const step = interior.steps.find((entry) => entry.id === stepId);
      expect(step?.hintBg).toBeUndefined();
    }
  });
});
