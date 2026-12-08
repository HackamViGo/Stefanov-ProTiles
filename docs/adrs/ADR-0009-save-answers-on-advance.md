---
kind: decision
id: ADR-0009
title: "Answers are saved when the visitor advances"
status: active
created: 2026-12-07
updated: 2026-12-07
owner: human
---

## Answers are saved when the visitor advances

Saving on every keystroke made Back ambiguous: it had to decide what to erase.
Answers are saved only when a step is committed (Continue or auto-advance).
Back never deletes anything from storage. The live total still shows the draft
of the current step, kept in memory. A refresh mid-step loses that one draft.

## Consequences

Data is deleted only by „Нова калкулация“, „От начало“, manual deletion or the
7-day expiry (counted from the last write). Each branch has its own key, so
several branches can be interrupted at once.
