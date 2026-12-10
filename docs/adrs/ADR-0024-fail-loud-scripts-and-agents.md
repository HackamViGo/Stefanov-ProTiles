---
kind: decision
id: ADR-0024
title: "Fail loud: one retry, then stop, in every script and agent run"
status: active
created: 2026-12-10
updated: 2026-12-10
owner: human
---

## Fail loud: one retry, then stop, in every script and agent run

Every script, test, helper and agent run (throwaway scripts included) follows
the "Fail loud" rules in `AGENTS.md`: no silent errors, a message that names
the step and what was expected, a timeout on every wait, one retry, then a
non-zero exit that stops the run. The cause is fixed in the code or the
script, and the run restarts from the failing step.

Trigger (#107, 2026-12-10): the audit subagent walked the calculator without
typing the area, so it never reached a real final screen. It kept trying
instead of failing, used a visible browser, and the owner had to stop it by
hand.

## Consequences

A stuck run costs at most two attempts and ends with a report that says where.
Skipping a failed step to "get the rest" is no longer allowed; a partial run
is rerun after the fix. Briefs for browser work name a headless script with
timeouts. The rule changes how agents check work, so it is recorded here; the
gates themselves are unchanged.
