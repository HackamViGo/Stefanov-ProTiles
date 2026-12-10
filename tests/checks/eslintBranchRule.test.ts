/**
 * @file C2-5 — ESLint no-restricted-syntax branch literal checks.
 */

import { spawnSync } from "node:child_process";
import { expect, it, vi } from "vitest";

// WHY: each test spawns the type-aware ESLint config in a child process; its
// cold start took more than the 5 s default on the CI runner (run 47973254448).
vi.setConfig({ testTimeout: 30_000 });

const BRANCH_FIXTURE_PATH = `${process.cwd()}/src/contracts/shared/assertJsonRecord.ts`;

const BRANCH_LITERAL_MESSAGE =
  "Do not branch on string literals for branch or branchId (see C2-5).";

type EslintJsonFile = {
  errorCount: number;
  messages: { ruleId: string | null; message: string }[];
};

function lintBranchSnippet(code: string): EslintJsonFile[] {
  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "eslint",
      "--stdin",
      "--stdin-filename",
      BRANCH_FIXTURE_PATH,
      "--max-warnings",
      "0",
      "--format",
      "json",
    ],
    { encoding: "utf8", input: code },
  );
  expect(result.stderr).toBe("");
  return JSON.parse(result.stdout) as EslintJsonFile[];
}

function branchLiteralErrors(results: EslintJsonFile[]): {
  errorCount: number;
  messages: string[];
} {
  const file = results[0];
  expect(file).toBeDefined();
  const branchMessages =
    file?.messages.filter(
      (message) =>
        message.ruleId === "no-restricted-syntax" &&
        message.message === BRANCH_LITERAL_MESSAGE,
    ) ?? [];
  return {
    errorCount: branchMessages.length,
    messages: branchMessages.map((message) => message.message),
  };
}

// spec: C2-5
it("eslint branch rule rejects branch === string literal", () => {
  const results = lintBranchSnippet(
    "export function probe(branch: string): boolean {\n  return branch === 'bathroom';\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule rejects branchId compared to empty string", () => {
  const results = lintBranchSnippet(
    "export function probe(branchId: string): boolean {\n  return branchId !== '';\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule rejects branch template literal comparison", () => {
  const results = lintBranchSnippet(
    "export function probe(branch: string): boolean {\n  return branch === `bathroom`;\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule rejects member branch compared to a literal", () => {
  const results = lintBranchSnippet(
    "export function probe(row: { branch: string }): boolean {\n  return row.branch === 'interior';\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule rejects switch on branch with string cases", () => {
  const results = lintBranchSnippet(
    "export function probe(branch: string): string {\n  switch (branch) {\n    case 'exterior':\n      return 'x';\n    default:\n      return 'y';\n  }\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule rejects switch on member branch with string cases", () => {
  const results = lintBranchSnippet(
    "export function probe(row: { branch: string }): string {\n  switch (row.branch) {\n    case 'exterior':\n      return 'x';\n    default:\n      return 'y';\n  }\n}\n",
  );
  const { errorCount, messages } = branchLiteralErrors(results);
  expect(errorCount).toBe(1);
  expect(messages).toEqual([BRANCH_LITERAL_MESSAGE]);
});

// spec: C2-5
it("eslint branch rule allows non-branch literal comparison", () => {
  const results = lintBranchSnippet(
    "export function probe(kind: string): boolean {\n  return kind === 'bathroom';\n}\n",
  );
  const { errorCount } = branchLiteralErrors(results);
  expect(errorCount).toBe(0);
  // The whole snippet is clean, not only free of branch messages.
  expect(results.reduce((sum, file) => sum + file.errorCount, 0)).toBe(0);
});
