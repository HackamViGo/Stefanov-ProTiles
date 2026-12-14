---
kind: standard
id: gates
title: "Gates, linters and tests"
status: active
created: 2026-12-07
updated: 2026-12-11
owner: human
---

## Gates, linters and tests

What is checked, when, and by which tool. If a rule can be checked by a machine
it is, and only what a machine cannot judge is left to a person (section 9).
Why the set looks like this: `ADR-0013` and `ADR-0014`.

## 1. Principles

- Use stock tools. Write a custom script only when no tool can check a rule of
  `SPEC.md`, and tie the script to that rule.
- A script is kept only if it (1) is not a list of paths, (2) enforces a rule
  of a spec or a standard, and (3) runs inside a git worktree.
- Gates must pass in a git worktree. They never assume `.git` is a directory.
- CI (job `check`) is the real gate. Local hooks save time but do not replace it.
- A deviation from a gate needs an inline reason (section 6).

## 2. Tiers

| Script         | When                                    | Budget      | Runs                                                                                                                                                                                                  |
| -------------- | --------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check:stop`   | end of a lead turn (Claude `Stop` hook) | 2 min       | `tsc --noEmit`, ESLint and dependency-cruiser on changed files, vitest for changed files (`vitest related`)                                                                                           |
| `check:commit` | `pre-commit`                            | about 1 min | Prettier, ESLint (`--max-warnings 0`), stylelint, markdownlint, `tsc --noEmit`, dependency-cruiser, knip, jscpd, frontmatter, secrets scan, editorconfig, content-schema, spec-ids, contracts-ceiling |
| `check:push`   | `pre-push`                              | about 3 min | `check:commit` plus vitest with coverage thresholds, TSDoc, gate-adr                                                                                                                                  |
| `check:ci`     | GitHub job `check`                      | 30 min      | `check:push` plus `next build` and Playwright                                                                                                                                                         |

`commit-msg` runs commitlint. `pre-commit` and `pre-push` never run the
Playwright suite.

## 3. Tools and their rules

### dependency-cruiser (`.dependency-cruiser.cjs`)

- `atom-imports-no-component`: files in `atoms/` import no file in `atoms/`,
  `molecules/`, `organisms/` or `templates/`.
- `molecule-imports-atoms-only`: a molecule imports atoms, never another
  molecule, an organism or a template.
- `organism-no-organism`: an organism imports molecules and atoms, never
  another organism or a template.
- `template-composes-organisms`: a template imports organisms, molecules and
  atoms, never another template.
- `quantity-input-only-in-quantity-card`: only `QuantityCard` imports
  `QuantityInput` (`C2-7`).
- `ui-imports-contracts-only`: `src/ui` never imports `src/logic`.
- `hooks-import-no-component`: `src/ui/hooks` imports no component.
- `contracts-pure`: `src/contracts` imports neither `src/ui` nor `src/logic`.
- `contacts-no-calculator`: `<contacts>` code imports nothing from
  `src/contracts/calculator` (`K1-2`).
- `no-circular`, `no-orphans`, `not-to-dev-dependency`.

### ESLint (`eslint.config.mjs`)

- Size and shape: `complexity` 12, `max-params` 4, `max-depth` 3,
  `max-nested-callbacks` 4, `max-lines-per-function`. There is no `max-lines`.
- No branch checks: `no-restricted-syntax` rejects a comparison of an
  identifier named `branch` or `branchId` with a string literal (`C2-5`).
- Deviations: `eslint-comments/require-description`,
  `eslint-comments/no-unlimited-disable`, `eslint-comments/disable-enable-pair`,
  and `@typescript-eslint/ban-ts-comment` with `ts-expect-error` allowed only
  with a description of at least 10 characters.
- Tests: `vitest/expect-expect`, `vitest/no-disabled-tests`,
  `vitest/no-focused-tests`, `vitest/no-identical-title`,
  `vitest/valid-expect`, `vitest/no-conditional-expect`.
- React and a11y: `react-hooks/rules-of-hooks`, `react-hooks/exhaustive-deps`,
  `jsx-a11y` recommended. TypeScript: no `any`.
- Packages to add in the tooling reset (no upgrades):
  `@eslint-community/eslint-plugin-eslint-comments`, `@vitest/eslint-plugin`.

### Other stock tools

| Tool            | Setting                                                                                                                                                                            |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| knip            | unused files and exports are errors                                                                                                                                                |
| jscpd           | threshold 0, `minLines` 3, `minTokens` 60 (unchanged)                                                                                                                              |
| stylelint       | `--max-warnings 0`                                                                                                                                                                 |
| markdownlint    | the repo's `.markdownlint.json`, 80 columns                                                                                                                                        |
| vitest coverage | include `src/contracts/calculator/**`, `src/contracts/pricing/**`, `src/contracts/handoff/**`, `src/logic/pricing/**`; thresholds lines 85, branches 80; set in `vitest.config.ts` |
| Playwright      | one flow per branch; runs in CI only                                                                                                                                               |

## 4. Custom checks (the only ones)

| Script                                | Checks                                                                                                                                  | Rules                              |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `scripts/checks/content-schema.ts`    | validates the catalog and each branch JSON with zod schemas from `src/contracts/`; checks option to catalog only                        | `C11-7`, `C8-12`, `C5-2`, `C4.4-4` |
| `scripts/checks/spec-ids.ts`          | every `// spec:` ID exists in a spec; for each built spec (`BUILT_SPECS`, `ADR-0016`), every rule not in the enforcement map has a test | `C11-1`                            |
| `scripts/checks/contracts-ceiling.ts` | at most 10 files in `src/contracts/calculator/`                                                                                         | `C7-3`                             |
| `scripts/checks/gate-adr.ts`          | a change to a protected file (section 5) also adds or changes an ADR in `docs/adrs/`                                                    | `C2-8`                             |
| `scripts/reports/size-report.ts`      | lists file sizes; never fails                                                                                                           | none (data for a later cap)        |

`content-schema` is added in build step 3, together with the catalog schema
and `zod` (#68). Until then `check:commit` does not run it.

Kept from before: `validate-frontmatter`, `secrets-scan`, `check-tsdoc`,
`editorconfig-check`. Everything else under `scripts/` and every other
`check:*` entry in `package.json` is removed in the tooling reset unless it
passes the three tests in section 1.

## 5. Protected gate files

An agent changes these files only when the owner asks. CI fails a change to them
without an ADR (`gate-adr`). No local hook blocks them; `.claude/settings.json`
and `.claude/hooks/` are read-only for agents at OS level (ADR-0035).

```text
eslint.config.mjs   .dependency-cruiser.cjs   vitest.config.ts
playwright.config.ts   knip.jsonc   .jscpd.json   stylelint.config.mjs
commitlint.config.mjs   .markdownlint.json   .markdownlint-cli2.jsonc
.markdownlintignore   .prettierrc.json   .editorconfig   tsconfig.json
package.json   pnpm-workspace.yaml   vercel.json   CODEOWNERS
.claude/settings.json   .claude/hooks/**   .husky/**   .github/**
scripts/checks/**   tests/checks/**
```

The list lives once in `.claude/hooks/lib/rules.mjs`. `gate-adr` reads the
same list.

### Owner documents

Only the owner and the lead (Claude) change these. `gate-adr` does not cover
them.

```text
SPEC.md   AGENTS.md   CLAUDE.md   docs/reference/*-spec.md
docs/reference/gates.md   docs/adrs/**
```

The list is `OWNER_DOCS` in `.claude/hooks/lib/rules.mjs`.

### Agent hooks

Claude Code runs these (`.claude/settings.json`, ADR-0028):

| Hook                  | When                                                        | What it does                                                                                                                                                                                     |
| --------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `guard.mjs`           | before every shell and GitHub MCP call                      | Blocks forbidden git and shell commands, PR merges and deletes through GitHub MCP, writes to `main`; blocks a call it cannot read                                                                |
| `stop-check.mjs`      | end of a lead turn with changed files                       | Runs `check:stop`; on failure the turn goes on with the first 30 lines of output                                                                                                                 |
| `scout-read-only.mjs` | before an `Explore` shell call; lives in `~/.claude/hooks/` | Allows one read-only command (`ls`, `tree`, `find`, `rg`, `grep`, `head`, `tail`, `wc`, `du`, `stat`, `file`, `jq`, read-only `git`), no pipes, no options that write or run programs (ADR-0036) |
| `session-start.mjs`   | session start, resume, clear and compaction                 | Prints the branch, changed files, the plan with `status: active` and its next step, the `PLAN.md` sections, then `.claude/lead.md`; fails loud over 9,000 characters (ADR-0036)                  |

Husky runs `check:commit` on commit and `check:push` on push.

## 6. Deviations

- A suppression, a skipped test or a weaker check needs an inline comment that
  says why. ESLint enforces this (section 3). A skipped test is written as an
  `eslint-disable-next-line vitest/no-disabled-tests -- <reason>`.
- A decision that changes how the project is tested or checked is an ADR.
- Lowering a threshold or severity is a gate-file change (section 5).

## 7. Tests

- Test behavior named in a spec rule, not internals. Each test cites its rule
  with `// spec: <ID>`.
- Helpers: pure inputs and outputs with fixtures, one test file per area.
- Golden scenarios: 5 to 8 answer sets per branch with the exact expected
  lines and total. The owner confirms the numbers once. Nobody changes them
  without the owner.
- UI: atoms and molecules keep their approved tests. One smoke test per
  organism. No coverage threshold on `src/ui`.
- End to end: one flow per branch, in CI only.
- No test is written to raise coverage. A test that asserts nothing about a
  rule is deleted.

## 8. GitHub and deployment

- `.github/rulesets/main.json` is imported once by the owner in the repository
  settings. It protects `main`: pull request required, status check `check`
  required, no force push, no deletion, no bypass for anyone.
- `.github/workflows/quality-gate.yml` runs `pnpm run check:ci` in the job
  `check`.
- Vercel deploys production only from `main`. The owner tests with `pnpm dev`.
  Previews are not used.
- Secret scanning and push protection are on (the repository is public).

## 9. What stays manual

1. The Bulgarian text in JSON: tone, spelling, the „Вие“ form.
2. How the pages look on mobile and on desktop.
3. Clicking through each branch from start to finish.
4. Whether each helper does one job (the reviewer agent and the owner read it;
   jscpd and knip catch the repeats).
