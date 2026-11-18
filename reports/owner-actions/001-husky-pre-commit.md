---
kind: runbook
id: owner-action-husky-pre-commit
title: "Owner action: update .husky/pre-commit (SUPERSEDED)"
status: deprecated
created: 2026-11-14
updated: 2026-11-18
owner: human
---

## Superseded 2026-11-18

Do **not** apply the old tier-1 `check:commit` / `run.ts --tier=1` instructions
from earlier drafts of this file. Live `.husky/pre-commit` already runs full
tier 2:

```sh
GIT_HOOK=pre-commit pnpm run check
```

Owner decision **D1** (2026-11-18): keep that full `pnpm run check` on
pre-commit. Docs are aligned in task
`.agent/tasks/active/052-docs-husky-align.json`. See
[`scripts/gates/README.md`](../../scripts/gates/README.md) and
[`docs/runbooks/setup.md`](../../docs/runbooks/setup.md#husky-hooks).
