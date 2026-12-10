# Session state: Sonnet (issue #116)

The only session state a `/sonnet` session keeps. Rewrite the body of #116
with the shape below at the end of every round and when the session ends.
Never comment on #116. Never write a session-state or handoff file.

## Rules

- Hold only what is not written anywhere else yet. A line leaves in the same
  step that turns it into an issue, a spec rule, an ADR or `PLAN.md`.
- No history and no summary of the chat: what is done lives in issues, commits
  and #91.
- Keep it short, about 30 lines. Longer means something should become an issue.
- Number the waiting items. More than 5 at the start of a session or after a
  round: ask the owner about them before anything new.

## Shape

```md
## Waiting for us

1. <open question or unsettled decision>: <what is known, your recommendation>

## Owner actions

- <only what the owner must do himself: a gate session, a merge, a purchase, keys>

## Unsaved local state

- <uncommitted or unpushed work, local files that matter; "None" if clean>

## Next step

- <the first thing the next session does>
```
