/**
 * @file gate: project markdown frontmatter matches document schema.
 */

import { describe, expect, it } from "vitest";

import {
  assertFrontmatter,
  collectFrontmatterIssues,
  isFrontmatterExempt,
  validateFrontmatterText,
} from "../../scripts/validate-frontmatter";

const VALID = `---
kind: standard
id: sample
title: Sample
status: draft
created: 2026-11-10
updated: 2026-11-10
---

# Body
`;

describe("validate-frontmatter", () => {
  it("passes on the live repository", () => {
    const { errors } = collectFrontmatterIssues(process.cwd());
    expect(errors).toEqual([]);
    expect(() => {
      assertFrontmatter(process.cwd());
    }).not.toThrow();
  });

  it("exempts README and AGENTS paths", () => {
    expect(isFrontmatterExempt("README.md")).toBe(true);
    expect(isFrontmatterExempt("AGENTS.md")).toBe(true);
    expect(isFrontmatterExempt("MASTER_PROJECT_AUDIT_BACKLOG.md")).toBe(true);
    expect(isFrontmatterExempt("docs/plan/archive/foo.md")).toBe(true);
  });

  it("accepts valid frontmatter bodies", () => {
    expect(validateFrontmatterText("docs/sample.md", VALID)).toEqual([]);
  });

  it("rejects missing frontmatter", () => {
    const errors = validateFrontmatterText(
      "docs/sample.md",
      "# No frontmatter\n",
    );
    expect(errors.some((e) => e.includes("missing YAML frontmatter"))).toBe(
      true,
    );
  });

  it("rejects invalid decision id without ADR prefix", () => {
    const text = `---
kind: decision
id: ADR-12
title: Bad
status: draft
created: 2026-11-10
updated: 2026-11-10
---
`;
    expect(
      validateFrontmatterText("docs/decisions/bad.md", text).some((e) =>
        e.includes("invalid id"),
      ),
    ).toBe(true);
  });

  // Full-repo walk and CLI stderr counters are covered via collectFrontmatterIssues on cwd.
});
