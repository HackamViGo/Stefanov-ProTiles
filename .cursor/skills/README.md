# Project-scoped Cursor skills

This folder holds **Superpowers-style** skills (workflow guides) used by agents on this repository. Cursor loads `SKILL.md` files from skill folders; the **workflow group folders** below are only for humans (navigation) — they are not part of the skill id.

## Layout

| Folder | Contents |
|--------|-----------|
| **`plan/`** | `brainstorming`, `writing-plans`, and (nested) `parallel/` / `verification/` skill copies used from this tree |
| **`frontend/`** | UI structure (`atomic-design-ui-logic`) and **design tokens / styling** (`web-styling-design-tokens`) |
| **`debugging/`** | `systematic-debugging`, `test-driven-development` |
| **`verification/`** | `verification-before-completion` (use when this skill is linked at repo root; nested copy also lives under `plan/verification/`) |
| **`ship-and-review/`** | Shipping work in git: `using-git-worktrees`, `finishing-a-development-branch`, and human review: `requesting-code-review`, `receiving-code-review` |
| **`meta-tooling/`** | Skills-ecosystem helpers: `find-skills`, `writing-skills` (not app delivery workflow) |
| **`using-superpowers/`** | When and how to invoke skills (general Superpowers rule; stays at this level) |

For UI and architecture rules for this app, use the user skill **`frontend/atomic-design-ui-logic/`**
