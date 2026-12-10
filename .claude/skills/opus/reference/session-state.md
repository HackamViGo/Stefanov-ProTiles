# Session state: Opus (issue #117)

The only session state an `/opus` session keeps. Rewrite the body of #117
with the shape below after every closed issue, when you start a new one, and
when the session ends. Never comment on #117. Never write a session-state or
handoff file.

## Rules

- Hold only the work in progress and what comes next. What is done goes to the
  issue's closing comment and one entry in the Decision log (#91).
- The "last step" line is precise enough to resume if the session ends in the
  middle of a task: run number, cycle, what was sent, what is awaited.
- Keep it short, about 20 lines.

## Shape

```md
## In progress

- #<n> <title>: run <r>/2, cycle <c>/3, branch `task/<n>-<slug>`,
  worktree `<path>`. Last step: <what was done last, what is awaited>.

## Next

1. #<n> <title>
2. #<n> <title>

## Unsaved local state

- <uncommitted work, unremoved worktrees, unpushed commits; "None" if clean>

## Blocked / waiting for the owner

- #<n>: <what the owner must do>
```
