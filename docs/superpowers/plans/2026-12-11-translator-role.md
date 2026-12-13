# Translator role Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/translator` questions the owner and writes one approved spec per
task, learning into a shared owner profile.

**Architecture:** One project skill folder with a flow and a task template;
the profile lives in `docs/superpowers/` so the translator can append to it
without `ALLOW_GATE_EDIT`. `CLAUDE.md` wires the role in.

**Tech Stack:** Markdown; gates run by the commit and push hooks.

**Spec:** `docs/superpowers/specs/2026-12-11-translator-role-design.md`

## Global Constraints

- English, except the owner's own words in the profile's glossary and the
  question examples (with English next to them).
- Skill frontmatter: `name: translator`, a `description` that starts
  "Use when the owner ...".
- No edits to vendored skills; `.claude/skills/translator/` is new.
- Work in `/home/agents/wt/translator-role`, branch `task/translator-role`,
  then fast-forward `dev`.

## Review Focus

- A profile line that is opinion, not fact with his words as evidence.
- A question the "never ask" list forbids (technical how-to, abstract "done"
  criteria, an open question without a default).
- The translator writing anything other than its spec and the profile.
- `CLAUDE.md` and the skill disagreeing on where the profile lives.
- The lead brainstorming an approved translator spec a second time.

---

### Task 1: Owner profile

**Files:** Create: `docs/superpowers/owner-profile.md`

- [ ] **Step 1:** Condense the analysis
  (`/tmp/claude-1001/s/220327822835/scratchpad/owner/profile-analysis.md`)
  into sections: How he writes; Glossary (his word → meaning → how to
  check); Recurring intents; Decision style; Failure patterns; Blind spots;
  "Learned" (empty, append-only, one dated line each). Keep what changes a
  decision; drop the evidence counts.
- [ ] **Step 2:** Head note: how to append (fact, his words, date; no
  emotion, no politeness).

### Task 2: Skill and template

**Files:** Create: `.claude/skills/translator/SKILL.md`,
`.claude/skills/translator/task-template.md`

- [ ] **Step 1:** `task-template.md`: the 14 fields (`*` = he almost never
  gives it; derive / ask rules), the process-request variant, the spec
  header `Approved by the owner: <date>`.
- [ ] **Step 2:** `SKILL.md`: the 7-step flow from the spec, the question
  rules (≤5, Bulgarian, numbered, default, ASCII for layout), the "never
  ask" list, the flags (REPEAT, conflict, reopened process), the commit rule
  (only the spec and the profile, on `dev`).

### Task 3: Wire in CLAUDE.md, commit, push

**Files:** Modify: `CLAUDE.md`

- [ ] **Step 1:** "Models": row `Translator | Sonnet, the owner's own
  session (/translator)`. "Workflow": a spec with `Approved by the owner`
  starts at `writing-plans`; every agent reads
  `docs/superpowers/owner-profile.md` before answering the owner. Skills:
  `translator` is the project's own skill beside the vendored ones.
- [ ] **Step 2:** Commit on `task/translator-role`; pre-commit hook exit 0.
- [ ] **Step 3:** Fast-forward `dev`, push; pre-push hook exit 0.
