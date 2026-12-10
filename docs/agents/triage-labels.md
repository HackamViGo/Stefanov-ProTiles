# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those
roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                               |
| -------------------------- | -------------------- | ----------------------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue               |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information              |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent               |
| `ready-for-human`          | `ready-for-human`    | Needs the owner: a decision, an approval or a command |
| `wontfix`                  | `wontfix`            | Will not be actioned                                  |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the
corresponding label string from this table.

Category roles, one per issue:

| Label in mattpocock/skills | Label in our tracker | Meaning                       |
| -------------------------- | -------------------- | ----------------------------- |
| `bug`                      | `bug`                | Something is broken           |
| `enhancement`              | `enhancement`        | New feature or improvement    |
| _(none)_                   | `chore`              | Docs, tooling, no site change |

Extra labels:

- `spec`: a parent issue from `to-spec`. Never dispatched; its child tasks
  are.
- `gate-change`: needs a protected gate file; owner-attended only (see
  [issue-tracker.md](issue-tracker.md)).

`ready-for-agent` means the issue meets the Definition of Ready in
[task-template.md](task-template.md).
