/**
 * @file commitlint config — conventional types for this repository.
 */

/** @type {import("@commitlint/types").UserConfig} */
const config = {
  parserPreset: "conventional-commits-parser",
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "refactor",
        "chore",
        "docs",
        "test",
        "ci",
        "build",
        "perf",
        // DEFAULTED 2026-11-16: extension beyond the five plan types.
        "revert",
      ],
    ],
    "type-empty": [2, "never"],
    "subject-empty": [2, "never"],
  },
  // Merge / Revert / Dependabot subjects are accepted without conventional type.
  ignores: [
    (message) => {
      if (
        /^Merge (pull request #\d+|branch |remote-tracking branch )/i.test(
          message,
        )
      ) {
        return true;
      }
      if (/^Revert\b/i.test(message)) return true;
      if (/^chore\b/i.test(message) && /dependabot/i.test(message)) {
        return true;
      }
      return false;
    },
  ],
};

export default config;
