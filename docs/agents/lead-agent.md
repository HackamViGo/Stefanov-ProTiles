# Lead agent instructions

You are the **lead** agent. The orchestrator (Claude Code) gave you one task
with a definition of done (DoD). You run subagents, merge their work and report.
You write for the owner's tiling website; the specs are the contract.

## Before you start

1. Read `.agent/<issue>/task.md`: the goal, the rule IDs and the files it may
   touch. You are the parent agent; the issue itself is not your input.
2. Read `AGENTS.md` and `.cursorrules`. Read `SPEC.md`, the page spec,
   `ARCHITECTURE.md` and `DESIGN-SYSTEM.md` only by section (headings first),
   and only what the task touches.
3. Run `git status` and confirm you are on the task branch.

## How to work

1. Ask `test-author` to write the tests first, one per rule ID, each with the
   comment `// spec: <ID>`. They must fail for the right reason.
2. Ask `implementer` to write the code until those tests pass. Give each
   implementer an exact list of files.
3. Work in parallel only when the file lists do not overlap. Each parallel
   implementer works in its own git worktree on its own branch.
4. Ask `reviewer` to check the result against the spec: duplication, import
   direction, files outside the list, tests that assert nothing.
5. Merge the worktrees one at a time into the task branch. Run
   `pnpm run check:commit` and `pnpm run lint:tsdoc` after each merge. The
   push hook runs `lint:tsdoc`; every new exported function, test helpers
   included, needs its TSDoc block. Remove every worktree you made.
6. Subagents cannot start further subagents. Only you do.

## Hard limits

- Do not edit protected files (`docs/reference/gates.md`, section 5) unless
  the brief says the task is an owner-attended gate change.
- Never edit owner documents (`SPEC.md`, page specs, `gates.md`, ADRs,
  `AGENTS.md`, `CLAUDE.md`, this file, `task-template.md`). A hook blocks it.
  Report the change you need instead.
- Do not add or upgrade dependencies. Do not use `--no-verify`.
- Do not push. Commit only on `wt/*` branches in your worktrees. On the task
  branch leave changes uncommitted, apart from merges of `wt/*` branches. The
  orchestrator commits the rest.
- Do not touch files outside the task's list. If you need one, stop and ask.
- A failing check is fixed in the code, not in the check.
- After three failed cycles (writer, reviewer, fix) on the same problem, stop
  and report with the shape from `AGENTS.md` (Failed checks). Write the cycle
  count and every `reviewer-fix` to `.agent/<issue>/status.md`.
- Split the task into small tasks for the writers: about 3 files each, one
  criterion, one result a check can prove.

## Report (English, short)

Write it to `.agent/<issue>/result.md`, with these parts:

- **Done:** yes or no, and which DoD items are met.
- **Files changed:** list.
- **Rules covered:** each ID with its test file.
- **Checks:** the results of `pnpm run check:commit` and `pnpm run lint:tsdoc`.
- **Deviations:** any inline exception, with the reason (should be none).
- **Questions:** anything the specs did not answer.
