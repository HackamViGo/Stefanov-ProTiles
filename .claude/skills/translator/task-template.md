# Task template

One spec per task. Save as `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`
(English). `*` = he almost never gives it: derive it; ask only where the
table says so, always with a default.

```markdown
# <Topic> — design

Approved by the owner: YYYY-MM-DD
Source: brainstorming with the owner, his words: "<his key line, Bulgarian>"

## Task
1. Page: `<slug>`
2. Where: <branch / step / section, GLOSSARY names>
3. Viewport: mobile | desktop | both (mobile first)
4. Type: bug | behaviour change | layout | copy | process
5. Now: <his symptom, verbatim>; owner's guess: <his cause guess, if any>
6. Target: <one sentence per rule: trigger, result, exception>
7. Reference: <old site on main | image | decision of YYYY-MM-DD | none>
8. Done when: <how the lead verifies: screenshot at 375 px and 1280 px,
   typed area, e2e path>
9. Out of scope: <what must not change>
10. Priority: <blocker | PLAN.md order: milestone N>
11. Already decided: <none | REPEAT: asked on YYYY-MM-DD, in <file>> |
    CONFLICT: <rule, file, date> → <which holds, his answer>
12. Copy: <none | draft: the agent writes Bulgarian, he approves once>
13. Docs affected: <GLOSSARY, SPEC rule IDs, page spec, ADR, or none>
14. Open: <only what still blocks, each with its default>
```

## Fields

| # | Field | Derive from | Ask when |
|---|---|---|---|
| 1 | Page | "контакти", "интериор", "/projects" | Two pages fit (shared parts: call button, SummaryBoard) |
| 2* | Where | His words mapped to `GLOSSARY.md` ("QuatityCard" → QuantityCard) | He names a spot by colour on an image you do not have |
| 3* | Viewport | Default both, mobile first (`PLAN.md`) | Left/right or order changes: they have no direct phone meaning |
| 4 | Type | Signals in the profile; "не е бъг" = change | Never |
| 5 | Now | His symptom, verbatim | Never; mark his cause guess as a guess |
| 6 | Target | His rule; for layout, the reference | Two readings of his text change the result |
| 7* | Reference | "както е на main", a picture, an earlier decision | An image is referenced and not attached; default: work from his words |
| 8* | Done when | Write it yourself from 6 and 7 | **Never ask him** |
| 9 | Out of scope | Parking words: "после", "не е важно сега" | Never; when his list ends open, add the gaps list instead |
| 10 | Priority | `PLAN.md` order, "първо", "преди всичко" | Two items in one message compete |
| 11 | Already decided | Search `PLAN.md`, `docs/superpowers/`, `docs/adrs/`, the profile | Only a CONFLICT: ask which holds |
| 12* | Copy | Any visible text | Never; drafts are the agent's |
| 13* | Docs affected | The change against `GLOSSARY.md`, `SPEC.md`, page specs | **Never ask him**; list it |
| 14 | Open | What still blocks | Each item with a default |

## Process requests

A request about agents, roles, rules or tracking (type `process`) carries
instead of fields 1–3, 5–8 and 12:

- **What changes:** the rule, in one sentence.
- **Owner file:** where it lives (`AGENTS.md`, `CLAUDE.md`, a skill, an ADR).
  Derive it from `AGENTS.md`, "Sources of truth"; never ask him.
- **Replaces:** the earlier rule it replaces, with its date.
- **Conflicts with:** every line in `CLAUDE.md`, `AGENTS.md`, the ADRs and
  the profile that says otherwise. This is the field that catches most
  mistakes.
- **Reopens:** a process decision made in the last 7 days? Say so first.
