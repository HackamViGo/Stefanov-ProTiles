# Agent roles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `AGENTS.md`, `CLAUDE.md` and `.cursorrules` describe the lead +
model-chosen writers setup and nothing older.

**Architecture:** Documents only. The model per role lives once, in a
"Models" table in `CLAUDE.md`; `AGENTS.md` refers to roles, not models.

**Tech Stack:** Markdown; gates `lint:md`, `lint:frontmatter`, `lint:tsdoc`
run by the commit and push hooks.

**Spec:** `docs/superpowers/specs/2026-12-10-agent-roles-design.md`

## Global Constraints

- Repo text in English; lines at most 80 characters (MD013).
- Keep each file's YAML frontmatter; set `updated: 2026-12-10`.
- Do not edit `.claude/skills/`, gates or hooks.
- Commit on `dev`; the hooks are the test.

## Review Focus

- A leftover reference to Cursor as the code writer, `.agent/`, `resolver`,
  `task-verifier`, `/opus` or `/sonnet` in `AGENTS.md`, `CLAUDE.md`,
  `.cursorrules`: `rg -n -i 'cursor writes|resolver|task-verifier|\.agent/|/opus|/sonnet'`
  returns nothing.
- A model name in `AGENTS.md`: models live only in `CLAUDE.md`.

---

### Task 1: AGENTS.md

**Files:** Modify: `AGENTS.md`

- [x] **Step 1:** Scope: "These rules apply to every agent in this repo."
  Role-specific Claude rules in `CLAUDE.md`; drop the Cursor sentence.
- [x] **Step 2:** After "Language", add "## Talking to the owner" with the six
  bullets from the spec (verdict first, say it at once, real names, disagree
  when he is wrong, own mistakes too, one recommendation).
- [x] **Step 3:** "When a task fails": 1. the implementer writes the task;
  2. on failure a stronger writer retries (models: `CLAUDE.md`, "Models");
  3. then the lead fixes it and work continues. Keep "Fail loud" link and
  "Nothing technical goes to the owner."
- [x] **Step 4:** Reading files: "ask `repo-scout` or use `rg`". Sources of
  truth item 2: `CLAUDE.md` only. Remove "Local `.cursor/` rules" wording.
- [x] **Step 5:** Run the Review Focus `rg`; expected: no match.

### Task 2: CLAUDE.md and .cursorrules

**Files:** Modify: `CLAUDE.md`, `.cursorrules`

- [x] **Step 1:** `CLAUDE.md` "Workflow": the main session is the lead
  (brainstorming, spec, plan, dispatch, review decisions, commits to `dev`);
  writers are subagents chosen by "Models". Remove "Cursor writes the code".
- [x] **Step 2:** Add "## Models" with the spec's roles table (Lead: main
  session; Implementer: Haiku when the plan gives the code, else Sonnet;
  Task reviewer: Sonnet; Final review: Opus; Fix loop: Haiku → Sonnet → lead;
  `repo-scout`, `researcher`: Haiku). One line: "Change a model here only."
- [x] **Step 3:** `.cursorrules`: replace with a short pointer: read
  `AGENTS.md`; if used, Cursor implements one plan task and stops; hooks
  block protected files, do not work around them.
- [x] **Step 4:** Run the Review Focus `rg`; expected: no match.
- [x] **Step 5:** Commit Tasks 1–2 on `dev`
  (`docs(agents): lead and model-chosen writers`); hook passes.

### Task 3: Memory and push

**Files:** Modify:
`/home/agents/.claude/projects/-home-agents-audit-clone/memory/owner-decision-log-and-autonomy.md`

- [x] **Step 1:** Fallback line becomes the model ladder; point to
  `CLAUDE.md`, "Models".
- [x] **Step 2:** `git push origin dev`; pre-push hook passes; CI `check` green.
