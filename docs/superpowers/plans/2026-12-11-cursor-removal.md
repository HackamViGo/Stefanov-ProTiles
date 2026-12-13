# Cursor Removal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove Cursor from the repo; every agent hook, rule list and skill
lives in `.claude/`, and the turn-end check runs again as a Claude `Stop` hook.

**Architecture:** `rules.mjs` (protected paths, forbidden shell commands)
moves to `.claude/hooks/lib/` and keeps its exports. A new
`.claude/hooks/stop-check.mjs` runs `check:stop`. The `frontend` skill moves
to `.claude/skills/frontend/` and loads by `paths:`. Cursor-only files and
docs go.

**Tech Stack:** Node ESM hooks, Claude Code hooks (`PreToolUse`, `Stop`),
Vitest, dependency-cruiser, ESLint flat config.

**Spec:** `docs/superpowers/specs/2026-12-11-system-fixes-design.md`, items
1 and 7. Items 2–4 are parked by the owner; item 6 is a diagnosis only.

**Execution:** the lead runs it (executing-plans): every task edits gate
files inside the owner's `ALLOW_GATE_EDIT=1` session, and tasks 1–3 share
the same config files.

## Global Constraints

- No dependency changes. No severity or threshold changes.
- Every deviation keeps or gets an inline `WHY` comment (ADR-0014).
- Hooks fail loud (ADR-0024): an unreadable hook input blocks (exit 2),
  never passes silently.
- Do not touch `.claude/skills/translator/` or `.claude/skills/brainstorming/`.

## Review Focus

- A guard that cannot parse its stdin must block, not allow (exit 2).
- The Stop hook must not loop: `stop_hook_active: true` exits 0.
- A turn with no changed files must not pay for `check:stop`.
- Vendored Superpowers skills stay out of ESLint and Prettier; only
  `frontend` is re-included.
- `gate-adr` still finds the protected list after the move.

---

### Task 1: Rules and Stop hook in `.claude/hooks`

**Files:**
- Move: `.cursor/hooks/lib/rules.mjs` → `.claude/hooks/lib/rules.mjs`
- Create: `.claude/hooks/stop-check.mjs`
- Modify: `.claude/hooks/guard.mjs`, `.claude/settings.json`,
  `scripts/checks/gate-adr.ts`, `scripts/check-tsdoc.ts`,
  `tests/checks/gateAdr.test.ts`, `.dependency-cruiser.cjs`

**Interfaces:** `rules.mjs` keeps `PROTECTED`, `OWNER_DOCS`, `toRepoPath`,
`isProtected`, `isOwnerDoc`, `gateEditAllowed`, `FORBIDDEN_SHELL`,
`checkShell`, `checkShellWrite`, `readStdin`.

- [ ] `git mv` the file. In it: drop `.cursorrules` and `.cursor/` from
  `PROTECTED`; drop `.cursor` and `docs/agents` from the legacy marker
  regex; reword Cursor comments; `readStdin` throws on bad JSON with the
  input's first 200 characters.
- [ ] `guard.mjs`: import from `./lib/rules.mjs`; a thrown `readStdin`
  exits 2 with the message.
- [ ] `stop-check.mjs`: exit 0 when `stop_hook_active` is true or
  `git status --porcelain` is empty; else run `pnpm run --silent
  check:stop` (timeout 110 s); on failure print
  `{"decision":"block","reason":"Quick checks failed…" + first 30 lines}`.
- [ ] `settings.json`: add `Stop` hook, timeout 120.
- [ ] Path updates in gate-adr, tsdoc (`.claude/hooks/`), gateAdr test,
  dependency-cruiser (`no-imports-from-cursor` → `no-imports-from-agent-tooling`
  on `^\\.claude/`, `includeOnly`).
- [ ] Verify: `pnpm exec vitest run tests/checks/gateAdr.test.ts` PASS;
  `echo '{"tool_name":"Bash","tool_input":{"command":"git push --force"}}' | node .claude/hooks/guard.mjs` exits 2;
  `echo 'x' | node .claude/hooks/guard.mjs` exits 2;
  `echo '{"stop_hook_active":true}' | node .claude/hooks/stop-check.mjs` exits 0 silently.

### Task 2: `frontend` skill into `.claude/skills`

**Files:** move `.cursor/skills/frontend/` → `.claude/skills/frontend/`;
modify `eslint.config.mjs`, `.dependency-cruiser.cjs`, `.jscpd.json`,
`.prettierignore`, `stylelint.config.mjs`.

- [ ] `git mv`. `SKILL.md`: add `paths: "src/ui/**, content/**"`; every
  `.cursor/skills/` path → `.claude/skills/`; decision step 3 becomes
  "decide yourself from DESIGN-SYSTEM.md and record the choice in the plan;
  never ask the owner a technical question".
- [ ] ESLint: `globalIgnores` gets `"!.claude/skills/frontend/**"` after
  `.claude/skills/**`; the blueprint block's `files` path; drop
  `.cursor/*` ignores. Prettier: `.claude/skills/*` + `!.claude/skills/frontend`.
  jscpd: `**/.claude/skills/frontend/**` replaces the `.cursor` entries.
  Stylelint: drop `**/.cursor/**`. dependency-cruiser: blueprint paths.
- [ ] Verify: `pnpm run lint:eslint`, `pnpm run format:check`,
  `pnpm run lint:cruise`, `pnpm run lint:dup` all PASS.

### Task 3: Delete Cursor leftovers, clean docs, ADR

- [ ] `git rm` `.cursor/hooks.json`, `.cursor/hooks/*.mjs`, `.cursorrules`;
  delete untracked `.cursor/hook-state/`. `.gitignore`: one line `.cursor/`.
  `CODEOWNERS`: drop `.cursorrules`. `.markdownlintignore`: drop `.cursor/`.
- [ ] Docs: `AGENTS.md`, `CLAUDE.md`, `README.md`, `DESIGN-SYSTEM.md`,
  `docs/reference/gates.md`, `docs/runbooks/setup.md`,
  `docs/runbooks/troubleshooting.md`, `docs/runbooks/knowledge-memory-backup.md`
  (delete), `docs/standards/*`, `docs/guides/agent-reference-ui-architecture.md`.
  Done when `rg -i cursor` outside `docs/adrs/`, `docs/superpowers/` and
  CSS `cursor:` hits is empty.
- [ ] ADR-0028: Cursor removed; agent tooling lives in `.claude/`; the
  turn-end check is a Claude `Stop` hook.
- [ ] Commit (hook runs `check:commit`), push `dev` (hook runs `check:push`).
