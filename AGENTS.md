---
kind: standard
id: agents
title: "Agent safeguards"
status: active
created: 2026-11-04
updated: 2026-12-08
owner: human
related:
  - docs/runbooks/setup.md
---

## Safeguards

Language, zero warnings and the FAILED CHECKS report shape:
[`.cursorrules`](.cursorrules). What each gate checks:
[`docs/reference/gates.md`](docs/reference/gates.md).

- Never use `git commit --no-verify` or `git push --no-verify`. Never weaken a
  hook, lower a threshold or a severity.
- A deviation (a suppression, a skipped test, a weaker check) needs an inline
  comment that says why (`ADR-0014`). A change to how the project is tested or
  checked needs an ADR.
- Gate files (`gates.md` section 5) are edited only in an owner-attended
  session (`ALLOW_GATE_EDIT=1`). Owner documents (`gates.md`, "Owner
  documents") are never edited by Cursor agents. Hooks block both.
- A failing gate is fixed in the code, not in the gate. After three failed
  attempts, stop and report.
- The hooks live in `.cursor/hooks/` and `.claude/hooks/`; the shared rules are
  `.cursor/hooks/lib/rules.mjs`.
