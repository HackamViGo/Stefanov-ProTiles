# Agent skill workflows

How Cursor agents should combine **tracked policy** (`AGENTS.md`), **Matt
Pocock skills** (`.agents/skills/`, local), and **repo-only Cursor skills**
(`.cursor/skills/`, mostly local). Duplicate Superpowers skills are archived at
`.cursor/skills/_archive-superpowers-matt-duplicates/`. Matt skills read runtime
config from `docs/agents/*`.

## Skill locations

| Tree              | Role                                                                                                                                                  | Git                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `.cursor/skills/` | Active: `frontend`, `knowledge-memory-mcp`, `when-missing-stack-info`, ship (`deploy-to-vercel`, …). Archive: `_archive-superpowers-matt-duplicates/` | Ignored except `frontend/` |
| `.agents/skills/` | Matt factory (`to-spec`, `triage`, `implement-spec`, `code-review`, …)                                                                                | Ignored                    |
| `docs/agents/`    | Issue tracker, triage labels, domain consumer rules, **this file**                                                                                    | Tracked                    |

Fresh clone: read `AGENTS.md` and `docs/agents/*`; bootstrap local trees per
`docs/runbooks/setup.md`.

## Gates (canonical)

| Moment                            | Command                                   |
| --------------------------------- | ----------------------------------------- |
| Claim work complete / merge / PR  | `pnpm run check` (tier 2)                 |
| `git commit` (Husky)              | `pnpm run check:pre-commit` (fast static) |
| `git push` (Husky)                | `pnpm run check`                          |
| Staged-only (not the commit hook) | `pnpm run check:commit` (tier 1)          |

Do not claim tier 2 success after `pnpm test` alone. `architecture.mdc` and
older blueprint text may be wrong about pre-commit — **`AGENTS.md` wins**.

## Choose a workflow

**Precedence:** explicit user message → `AGENTS.md` → skills → defaults.

| Situation                                                      | Workflow                                                                     |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Bug, failing test, unexpected behavior                         | `.agents` `diagnosing-bugs`                                                  |
| New feature, UI, or behavior without approved spec             | Matt: `grill-with-docs` → `to-spec` → `to-tickets` → implement               |
| Spec + tickets already in GitHub                               | `.agents` `implement` / `implement-spec`                                     |
| User invokes factory slash skills (`/to-spec`, chief-of-staff) | Matt: `to-spec` → `to-tickets` → `implement-spec`                            |
| Product UI in this repo                                        | After spec: `.cursor/skills/frontend`                                        |
| Gate/README trap during a task                                 | `.cursor` `knowledge-memory-mcp`                                             |
| Deploy / Vercel / ship                                         | `.cursor` `deploy-to-vercel`; finish with `pnpm run check`                   |
| PR body                                                        | User git rules (`gh pr create` HEREDOC); `.agents/pr` is optional shape only |
| Stack version unknown                                          | `.cursor` `when-missing-stack-info` before guessing                          |

### TDD and debug

- **`tdd`** via `.agents` `implement` / `implement-spec`.
- Do not load archived `debugging/` or `plan/` skills from
  `_archive-superpowers-matt-duplicates/`.

### Domain and ADRs

- **Glossary:** root `GLOSSARY.md`.
- **ADRs:** `docs/adrs/ADR-NNNN-*.md`. Layer truth: `ARCHITECTURE.md`. See
  `docs/agents/domain.md`.

## Out of scope in this repo

- **`.agents/setup-pre-commit`:** generic Husky/npm template — conflicts with
  existing `scripts/gates/` and `pnpm run check:pre-commit`. Use
  `docs/standards/contributing.md` instead.
- **`.agents/git-guardrails-claude-code`:** Claude Code only; Cursor uses ship
  hooks and `AGENTS.md` safeguards.

## Completion checklist

Before saying work is ready to merge or ship:

1. Run the command that proves the claim (see Gates above).
2. For integration claims, run **`pnpm run check`**.
3. Commit only when the user asks; hooks run `check:pre-commit` on commit.
