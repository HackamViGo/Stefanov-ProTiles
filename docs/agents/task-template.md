# Task issue template

One issue is one task. The orchestrator creates it with the grilling and
to-tickets skills. Label `ready-for-agent` means it may start without asking.

## Title

`<area>: <result>`, for example `helpers: persistence.ts commit model`.

## Body

### Goal

One or two sentences: what exists when this is done.

### Rules

The rule IDs from the specs that this task must satisfy, for example
`C4.2-1`, `C4.2-4`.

### Allowed files

An exact list of files or folders the task may create or change. Nothing else.

### Tests first

The tests to write before the code, one per rule ID.

### Blocked by

`#<n>` for each issue that must close first (GitHub dependencies).

### Definition of done

- [ ] `pnpm run check:commit` passes.
- [ ] Each rule ID has a test with `// spec: <ID>`, and all pass.
- [ ] The reviewer found no duplication, no import direction violation and
      no change outside the allowed files.
- [ ] No protected file, dependency or version changed.
- [ ] The lead's report is attached as a comment.

### Notes

Anything the agent needs that the specs do not say.
