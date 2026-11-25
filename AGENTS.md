---
kind: standard
id: agents
title: "Agent safeguards"
status: active
created: 2026-11-04
updated: 2026-11-26
owner: human
related:
  - docs/runbooks/setup.md
  - scripts/archive/cursor-hooks/README.md
---

## Safeguards

Language, zero-warnings, and Failed Checks report shape:
[`.cursorrules`](.cursorrules).

Do **not** use `git commit --no-verify` or `git push --no-verify`, weaken hooks,
add suppression comments, edit `scripts/bypass-allowlist.json`, or change gate
thresholds unless the owner explicitly asks. New bypasses need an allowlist row
with a **note** and owner review.

Agents **must not** edit [`.cursorrules`](.cursorrules) while agent hooks are on
(safeguard deny). Only the owner changes that file.

**Test assertion floor:** `pnpm run check:test-assertion-floor` fails when
`it(` / `expect(` counts drop vs `HEAD` for any `tests/**/*.test.ts`. There is
no owner approve step and no hash manifest.

When a gate fails, **never** edit safeguard files
(ESLint/knip/Husky/workflows/gate scripts, allowlist) by hand. The owner may
disable **agent** hooks (`stop hooks`) during audits; **ship** git/deploy guards
stay on. See
[`scripts/archive/cursor-hooks/README.md`](scripts/archive/cursor-hooks/README.md).
