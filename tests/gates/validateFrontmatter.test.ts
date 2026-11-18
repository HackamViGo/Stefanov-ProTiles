/**
 * @file gate: project markdown frontmatter matches document schema.
 */

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

const schemasDir = join(process.cwd(), "docs", "schemas");

/**
 * Seeds a temp repo with a copy of docs/schemas for frontmatter validation.
 *
 * @param repoRoot - Temporary repository root (already `git init`'d).
 */
function seedRepoWithFrontmatterSchemas(repoRoot: string): void {
  mkdirSync(join(repoRoot, "docs", "schemas"), { recursive: true });
  cpSync(
    join(process.cwd(), "docs", "schemas"),
    join(repoRoot, "docs", "schemas"),
    {
      recursive: true,
    },
  );
}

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
    expect(
      validateFrontmatterText("docs/sample.md", VALID, { schemasDir }),
    ).toEqual([]);
  });

  it("rejects missing frontmatter", () => {
    const errors = validateFrontmatterText(
      "docs/sample.md",
      "# No frontmatter\n",
      { schemasDir },
    );
    expect(errors.some((e) => e.includes("missing YAML frontmatter"))).toBe(
      true,
    );
  });

  it("rejects unknown kind via document schema enum", () => {
    const text = `---
kind: not-a-kind
id: sample
title: Bad
status: draft
created: 2026-11-10
updated: 2026-11-10
---
`;
    const errors = validateFrontmatterText("docs/sample.md", text, {
      schemasDir,
    });
    expect(errors.some((e) => e.includes('invalid kind "not-a-kind"'))).toBe(
      true,
    );
  });

  it("rejects decision id that violates kind schema", () => {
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
      validateFrontmatterText("docs/decisions/bad.md", text, {
        schemasDir,
      }).some((e) => e.includes("invalid id")),
    ).toBe(true);
  });

  it("rejects unexpected fields on decision kind schema", () => {
    const text = `---
kind: decision
id: ADR-9999
title: Extra
status: draft
created: 2026-11-10
updated: 2026-11-10
extraProp: nope
---
`;
    const errors = validateFrontmatterText("docs/decisions/extra.md", text, {
      schemasDir,
    });
    expect(errors.some((e) => e.includes('unexpected field "extraProp"'))).toBe(
      true,
    );
  });

  it("rejects one-way related when repoRoot is provided", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-related-"));
    mkdirSync(join(repoRoot, "docs"), { recursive: true });
    writeFileSync(
      join(repoRoot, "docs", "a.md"),
      `---
kind: standard
id: a
title: A
status: draft
created: 2026-11-10
updated: 2026-11-10
related:
  - b.md
---
`,
    );
    writeFileSync(
      join(repoRoot, "docs", "b.md"),
      `---
kind: standard
id: b
title: B
status: draft
created: 2026-11-10
updated: 2026-11-10
---
`,
    );
    const errors = validateFrontmatterText(
      "docs/a.md",
      `---
kind: standard
id: a
title: A
status: draft
created: 2026-11-10
updated: 2026-11-10
related:
  - b.md
---
`,
      { repoRoot, schemasDir },
    );
    expect(
      errors.some((e) => e.includes("has no related back to docs/a.md")),
    ).toBe(true);
  });

  it("fails tracked invalid markdown but ignores gitignored invalid markdown", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-git-scope-"));
    execFileSync("git", ["init"], { cwd: repoRoot });
    writeFileSync(join(repoRoot, ".gitignore"), "ignored/\n");
    seedRepoWithFrontmatterSchemas(repoRoot);
    writeFileSync(
      join(repoRoot, "tracked-bad.md"),
      "# tracked without frontmatter\n",
    );
    mkdirSync(join(repoRoot, "ignored"), { recursive: true });
    writeFileSync(
      join(repoRoot, "ignored", "ignored-bad.md"),
      "# ignored without frontmatter\n",
    );
    execFileSync("git", ["add", "tracked-bad.md", ".gitignore", "docs"], {
      cwd: repoRoot,
    });

    const { errors } = collectFrontmatterIssues(repoRoot);
    expect(errors.some((e) => e.includes("tracked-bad.md"))).toBe(true);
    expect(errors.some((e) => e.includes("ignored-bad.md"))).toBe(false);
  });

  it("skips tracked markdown deleted from disk without git rm", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-deleted-tracked-"));
    execFileSync("git", ["init"], { cwd: repoRoot });
    seedRepoWithFrontmatterSchemas(repoRoot);
    writeFileSync(join(repoRoot, "tracked.md"), VALID);
    execFileSync("git", ["add", "tracked.md", "docs"], { cwd: repoRoot });
    execFileSync(
      "git",
      [
        "-c",
        "user.name=tmp",
        "-c",
        "user.email=tmp@test",
        "commit",
        "-m",
        "add",
      ],
      { cwd: repoRoot },
    );
    rmSync(join(repoRoot, "tracked.md"));

    const { checked, errors } = collectFrontmatterIssues(repoRoot);
    expect(errors.some((e) => e.includes("ENOENT"))).toBe(false);
    expect(errors.some((e) => e.includes("tracked.md"))).toBe(false);
    expect(checked).toBe(0);
  });

  // Full-repo walk and CLI stderr counters are covered via collectFrontmatterIssues on cwd.
});
